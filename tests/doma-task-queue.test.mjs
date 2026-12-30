import test from "node:test";
import assert from "node:assert/strict";
import { createTaskQueue, TASK_STATES } from "../preview/doma-task-queue.js";

function memoryStore() {
  const data = new Map();
  return {
    async get(id) { return data.get(id) || null; },
    async getAll() { return [...data.values()]; },
    async add(task) {
      if (data.has(task.id)) {
        const error = new Error("Duplicate task key");
        error.name = "ConstraintError";
        throw error;
      }
      data.set(task.id, structuredClone(task));
    },
    async put(task) { data.set(task.id, structuredClone(task)); },
    async claim(id, owner, at, leaseMs) {
      const task = data.get(id);
      if (!task || task.state === TASK_STATES.QUEUED) return false;
      if (task.leaseOwner && Number(task.leaseUntil) > at) return false;
      data.set(id, { ...task, leaseOwner: owner, leaseUntil: at + leaseMs, updatedAt: at });
      return true;
    },
    async renewClaim(id, owner, at, leaseMs) {
      const task = data.get(id);
      if (!task || task.leaseOwner !== owner || task.state === TASK_STATES.QUEUED) return false;
      data.set(id, { ...task, leaseUntil: at + leaseMs, updatedAt: at });
      return true;
    },
    async delete(id) { data.delete(id); },
  };
}

test("offline enqueue persists locally without dispatching", async () => {
  const store = memoryStore();
  let online = false;
  let calls = 0;
  const queue = createTaskQueue({ store, isOnline: () => online, dispatch: async () => { calls++; } });
  const task = await queue.enqueue({ agent: "juno", taskId: "IMAGE-001", payload: { request: "audit image flow" } });
  assert.equal(task.state, TASK_STATES.LOCAL_PENDING);
  assert.equal((await queue.syncPending()).status, "offline");
  assert.equal(calls, 0);
  assert.equal((await queue.list()).length, 1);
});

test("online sync marks queued only after acknowledged receipt", async () => {
  const store = memoryStore();
  const queue = createTaskQueue({
    store,
    isOnline: () => true,
    dispatch: async task => ({ accepted: true, receipt: { issue: 123, taskId: task.taskId } }),
  });
  await queue.enqueue({ agent: "gemini", taskId: "VIDEO-001", payload: {} });
  const result = await queue.syncPending();
  assert.deepEqual(result, { status: "synced", processed: 1, remaining: 0 });
  assert.equal((await queue.list())[0].state, TASK_STATES.QUEUED);
});

test("failed or unacknowledged dispatch remains pending and is retryable", async () => {
  const store = memoryStore();
  let fail = true;
  const queue = createTaskQueue({
    store,
    isOnline: () => true,
    dispatch: async () => {
      if (fail) throw new Error("temporary network error");
      return { accepted: true, receipt: { issue: 456 } };
    },
  });
  await queue.enqueue({ agent: "chatgpt", taskId: "AUDIO-001", payload: {} });
  assert.equal((await queue.syncPending()).status, "pending");
  assert.equal((await queue.list())[0].state, TASK_STATES.LOCAL_PENDING);
  fail = false;
  assert.equal((await queue.syncPending()).status, "synced");
});

test("duplicate task IDs are idempotent", async () => {
  const store = memoryStore();
  const queue = createTaskQueue({ store, isOnline: () => false, dispatch: async () => ({}) });
  const first = await queue.enqueue({ agent: "juno", taskId: "IMAGE-001", payload: { v: 1 } });
  const second = await queue.enqueue({ agent: "juno", taskId: "IMAGE-001", payload: { v: 2 } });
  assert.equal(first.id, second.id);
  assert.equal((await queue.list()).length, 1);
  assert.deepEqual(second.payload, { v: 1 });
});

test("invalid agents, IDs, and oversized payloads are rejected", async () => {
  const queue = createTaskQueue({ store: memoryStore(), isOnline: () => false, dispatch: async () => ({}) });
  await assert.rejects(queue.enqueue({ agent: "unknown", taskId: "IMAGE-001" }), /Unsupported agent/);
  await assert.rejects(queue.enqueue({ agent: "juno", taskId: "bad" }), /Invalid task ID/);
  await assert.rejects(queue.enqueue({ agent: "juno", taskId: "IMAGE-002", payload: { data: "x".repeat(70000) } }), /64 KiB/);
});


test("interrupted DISPATCHING tasks are recovered with the stable idempotency key", async () => {
  const store = memoryStore();
  const interrupted = {
    id: "juno:IMAGE-099",
    agent: "juno",
    taskId: "IMAGE-099",
    payload: { request: "resume after reload" },
    state: TASK_STATES.DISPATCHING,
    createdAt: 100,
    updatedAt: 101,
    attempts: 0,
    receipt: null,
    lastError: null,
  };
  await store.put(interrupted);

  let dispatchedId = null;
  const queue = createTaskQueue({
    store,
    isOnline: () => true,
    dispatch: async task => {
      dispatchedId = task.id;
      return { accepted: true, receipt: { issue: 789, idempotencyKey: task.id } };
    },
  });

  const result = await queue.syncPending();
  assert.deepEqual(result, { status: "synced", processed: 1, remaining: 0 });
  assert.equal(dispatchedId, "juno:IMAGE-099");
  assert.equal((await queue.list())[0].state, TASK_STATES.QUEUED);
});

test("concurrent duplicate enqueues create one stable task record", async () => {
  const store = memoryStore();
  const queue = createTaskQueue({ store, isOnline: () => false, dispatch: async () => ({}) });
  const [first, second] = await Promise.all([
    queue.enqueue({ agent: "juno", taskId: "IMAGE-003", payload: { v: 1 } }),
    queue.enqueue({ agent: "juno", taskId: "IMAGE-003", payload: { v: 2 } }),
  ]);
  assert.equal(first.id, "juno:IMAGE-003");
  assert.equal(second.id, "juno:IMAGE-003");
  assert.equal((await queue.list()).length, 1);
});


test("two queue instances cannot dispatch the same task while a lease is active", async () => {
  const store = memoryStore();
  let releaseDispatch;
  let calls = 0;
  const waiting = new Promise(resolve => { releaseDispatch = resolve; });
  const dispatch = async task => {
    calls += 1;
    await waiting;
    return { accepted: true, receipt: { taskId: task.taskId } };
  };
  let clock = 1000;
  const options = { store, isOnline: () => true, now: () => clock, dispatch };
  const first = createTaskQueue({ ...options, makeId: () => "worker-a" });
  const second = createTaskQueue({ ...options, makeId: () => "worker-b" });
  await first.enqueue({ agent: "juno", taskId: "IMAGE-004", payload: {} });

  const firstSync = first.syncPending();
  await Promise.resolve();
  const secondResult = await second.syncPending();
  assert.equal(calls, 1);
  assert.deepEqual(secondResult, { status: "pending", processed: 0, remaining: 1 });

  releaseDispatch();
  assert.deepEqual(await firstSync, { status: "synced", processed: 1, remaining: 0 });
  assert.equal(calls, 1);
});

test("expired dispatch leases can be reclaimed after a worker stops", async () => {
  const store = memoryStore();
  let clock = 5000;
  const queue = createTaskQueue({
    store,
    isOnline: () => true,
    now: () => clock,
    makeId: () => "worker-recovery",
    dispatch: async task => ({ accepted: true, receipt: { id: task.id } }),
  });
  await queue.enqueue({ agent: "gemini", taskId: "VIDEO-002", payload: {} });
  const task = (await queue.list())[0];
  await store.put({ ...task, state: TASK_STATES.DISPATCHING, leaseOwner: "dead-worker", leaseUntil: 6000 });
  assert.equal((await queue.syncPending()).status, "pending");

  clock = 7001;
  assert.equal((await queue.syncPending()).status, "synced");
  const recovered = (await queue.list())[0];
  assert.equal(recovered.state, TASK_STATES.QUEUED);
  assert.equal("leaseOwner" in recovered, false);
});


test("active dispatch renews its lease while a slow provider is running", async () => {
  const store = memoryStore();
  let releaseDispatch;
  let calls = 0;
  const waiting = new Promise(resolve => { releaseDispatch = resolve; });
  const dispatch = async task => {
    calls += 1;
    await waiting;
    return { accepted: true, receipt: { id: task.id } };
  };
  const first = createTaskQueue({ store, isOnline: () => true, dispatch, leaseMs: 30, makeId: () => "slow-worker" });
  const second = createTaskQueue({ store, isOnline: () => true, dispatch: async () => { calls += 1; return { accepted: true, receipt: {} }; }, leaseMs: 30, makeId: () => "other-worker" });
  await first.enqueue({ agent: "juno", taskId: "IMAGE-005", payload: {} });
  const firstSync = first.syncPending();
  await new Promise(resolve => setTimeout(resolve, 75));
  const secondResult = await second.syncPending();
  assert.equal(calls, 1);
  assert.deepEqual(secondResult, { status: "pending", processed: 0, remaining: 1 });
  releaseDispatch();
  assert.deepEqual(await firstSync, { status: "synced", processed: 1, remaining: 0 });
  assert.equal(calls, 1);
});
