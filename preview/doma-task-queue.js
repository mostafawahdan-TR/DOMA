/**
 * DOMA offline task queue.
 *
 * The queue persists task envelopes locally. Cloud dispatch is injected by the
 * host application; this module deliberately contains no credentials or
 * GitHub token handling.
 */

export const TASK_STATES = Object.freeze({
  LOCAL_PENDING: "LOCAL_PENDING",
  DISPATCHING: "DISPATCHING",
  QUEUED: "QUEUED",
});

const AGENTS = new Set(["gemini", "juno", "chatgpt"]);
const MAX_PAYLOAD_BYTES = 64 * 1024;

function assertTaskInput(input) {
  if (!input || typeof input !== "object") throw new TypeError("Task input is required");
  const agent = String(input.agent || "").toLowerCase();
  const taskId = String(input.taskId || "").trim();
  if (!AGENTS.has(agent)) throw new TypeError("Unsupported agent");
  if (!/^[A-Z]+-[0-9]+$/.test(taskId)) throw new TypeError("Invalid task ID");
  const payload = input.payload ?? {};
  const serialized = JSON.stringify(payload);
  if (serialized === undefined || new TextEncoder().encode(serialized).byteLength > MAX_PAYLOAD_BYTES) {
    throw new RangeError("Task payload must be JSON and no larger than 64 KiB");
  }
  return { agent, taskId, payload: JSON.parse(serialized) };
}

export function createIndexedDBTaskStore({
  indexedDB = globalThis.indexedDB,
  dbName = "doma-command-center",
} = {}) {
  if (!indexedDB) throw new Error("IndexedDB is unavailable in this environment");

  let dbPromise;
  function open() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(dbName, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains("tasks")) {
            const store = db.createObjectStore("tasks", { keyPath: "id" });
            store.createIndex("state", "state", { unique: false });
            store.createIndex("createdAt", "createdAt", { unique: false });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error("IndexedDB open failed"));
      });
    }
    return dbPromise;
  }

  async function transact(mode, operation) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("tasks", mode);
      const store = tx.objectStore("tasks");
      let result;
      try {
        result = operation(store);
      } catch (error) {
        reject(error);
        return;
      }
      tx.oncomplete = () => resolve(result?.result ?? result);
      tx.onerror = () => reject(tx.error || new Error("IndexedDB transaction failed"));
      tx.onabort = () => reject(tx.error || new Error("IndexedDB transaction aborted"));
    });
  }

  return Object.freeze({
    get(id) {
      return transact("readonly", store => store.get(id));
    },
    getAll() {
      return transact("readonly", store => store.getAll());
    },
    add(task) {
      return transact("readwrite", store => store.add(task));
    },
    put(task) {
      return transact("readwrite", store => store.put(task));
    },
    delete(id) {
      return transact("readwrite", store => store.delete(id));
    },
    claim(id, owner, at, leaseMs) {
      return open().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction("tasks", "readwrite");
        const store = tx.objectStore("tasks");
        let claimed = false;
        const request = store.get(id);
        request.onsuccess = () => {
          const task = request.result;
          if (!task || task.state === TASK_STATES.QUEUED) return;
          if (task.leaseOwner && Number(task.leaseUntil) > at) return;
          store.put({ ...task, leaseOwner: owner, leaseUntil: at + leaseMs, updatedAt: at });
          claimed = true;
        };
        tx.oncomplete = () => resolve(claimed);
        tx.onerror = () => reject(tx.error || new Error("IndexedDB claim failed"));
        tx.onabort = () => reject(tx.error || new Error("IndexedDB claim aborted"));
      }));
    },
    renewClaim(id, owner, at, leaseMs) {
      return open().then(db => new Promise((resolve, reject) => {
        const tx = db.transaction("tasks", "readwrite");
        const store = tx.objectStore("tasks");
        let renewed = false;
        const request = store.get(id);
        request.onsuccess = () => {
          const task = request.result;
          if (!task || task.leaseOwner !== owner || task.state === TASK_STATES.QUEUED) return;
          store.put({ ...task, leaseUntil: at + leaseMs, updatedAt: at });
          renewed = true;
        };
        tx.oncomplete = () => resolve(renewed);
        tx.onerror = () => reject(tx.error || new Error("IndexedDB lease renewal failed"));
        tx.onabort = () => reject(tx.error || new Error("IndexedDB lease renewal aborted"));
      }));
    },
  });
}

export function createTaskQueue({
  store,
  dispatch,
  isOnline = () => globalThis.navigator?.onLine !== false,
  now = () => Date.now(),
  makeId = () => globalThis.crypto?.randomUUID?.() || `task-${now()}-${Math.random().toString(16).slice(2)}`,
  leaseMs = 30_000,
} = {}) {
  if (!store || typeof store.get !== "function" || typeof store.getAll !== "function" ||
      typeof store.add !== "function" || typeof store.put !== "function") {
    throw new TypeError("A persistent task store with atomic add/get operations is required");
  }
  if (typeof dispatch !== "function") throw new TypeError("A dispatch adapter is required");

  let syncPromise = null;
  const workerId = makeId();
  if (!Number.isFinite(leaseMs) || leaseMs < 3) throw new RangeError("leaseMs must be at least 3 ms");

  async function enqueue(input) {
    const valid = assertTaskInput(input);
    const id = `${valid.agent}:${valid.taskId}`;
    const existing = await store.get(id);
    if (existing) return existing;

    const task = {
      id,
      ...valid,
      state: TASK_STATES.LOCAL_PENDING,
      createdAt: now(),
      updatedAt: now(),
      attempts: 0,
      receipt: null,
      lastError: null,
    };
    try {
      // The object-store primary key makes this insert atomic across tabs.
      // A concurrent enqueue with the same stable ID wins exactly once.
      await store.add(task);
      return task;
    } catch (error) {
      const raced = await store.get(id);
      if (raced) return raced;
      throw error;
    }
  }

  async function syncPending() {
    if (syncPromise) return syncPromise;
    syncPromise = (async () => {
      if (!isOnline()) return { status: "offline", processed: 0, remaining: (await store.getAll()).length };

      let processed = 0;
      const tasks = (await store.getAll())
        .filter(task => task.state === TASK_STATES.LOCAL_PENDING || task.state === TASK_STATES.DISPATCHING)
        .sort((a, b) => a.createdAt - b.createdAt);

      for (const task of tasks) {
        if (!isOnline()) break;
        // IndexedDB readwrite transactions serialize claims across tabs. A live
        // lease prevents another tab from dispatching this task concurrently.
        if (typeof store.claim !== "function") {
          throw new Error("Task store must implement atomic claim(id, owner, now, leaseMs)");
        }
        const claimed = await store.claim(task.id, workerId, now(), leaseMs);
        if (!claimed) continue;
        const current = await store.get(task.id);
        if (!current || current.leaseOwner !== workerId) continue;
        const sending = { ...current, state: TASK_STATES.DISPATCHING, updatedAt: now(), lastError: null };
        await store.put(sending);
        let heartbeat;
        let leaseLost = false;
        if (typeof store.renewClaim === "function") {
          heartbeat = setInterval(() => {
            void store.renewClaim(task.id, workerId, now(), leaseMs)
              .then(renewed => { if (!renewed) leaseLost = true; })
              .catch(() => { leaseLost = true; });
          }, Math.max(1, Math.floor(leaseMs / 3)));
        }
        try {
          // A previous page/session may have stopped after dispatch began but before
          // its receipt was persisted. Retrying is at-least-once, so adapters MUST
          // use the stable task.id as their idempotency key.
          const result = await dispatch(sending);
          if (leaseLost) throw new Error("Dispatch lease was lost before acknowledgement");
          if (!result || result.accepted !== true || !result.receipt) {
            throw new Error("Dispatch adapter did not return an acknowledged receipt");
          }
          const queued = {
            ...sending,
            state: TASK_STATES.QUEUED,
            updatedAt: now(),
            attempts: sending.attempts + 1,
            receipt: result.receipt,
            lastError: null,
          };
          delete queued.leaseOwner;
          delete queued.leaseUntil;
          await store.put(queued);
          processed += 1;
        } catch (error) {
          const pending = {
            ...sending,
            state: TASK_STATES.LOCAL_PENDING,
            updatedAt: now(),
            attempts: sending.attempts + 1,
            lastError: String(error?.message || error).slice(0, 500),
          };
          delete pending.leaseOwner;
          delete pending.leaseUntil;
          await store.put(pending);
        } finally {
          if (heartbeat) clearInterval(heartbeat);
        }
      }

      const remaining = (await store.getAll()).filter(task => task.state !== TASK_STATES.QUEUED).length;
      return { status: remaining ? "pending" : "synced", processed, remaining };
    })().finally(() => { syncPromise = null; });
    return syncPromise;
  }

  return Object.freeze({ enqueue, syncPending, list: () => store.getAll() });
}

export function attachOnlineSync(queue, target = globalThis.window) {
  if (!target?.addEventListener) return () => {};
  const onOnline = () => { void queue.syncPending(); };
  target.addEventListener("online", onOnline);
  return () => target.removeEventListener("online", onOnline);
}
