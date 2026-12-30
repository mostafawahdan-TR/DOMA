# DOMA Command Center — GitHub-first design

Status: **Phase 1 implementation proposal**  
Repository baseline: `b1359746b371b0eb06aa3db916b9a67d39211583`  
Implementation branch: `orchestration/doma-command-center-v1`

## Owner-selected operating mode

- GitHub is the only control plane in Phase 1. No separate hosting, Gmail dependency, paid service, or new database is required.
- Online: GitHub Issues hold task requests; GitHub Actions validates and queues them; dedicated agent runners may later claim tasks and work only on their assigned branches.
- Offline: DOMA's local-only capabilities remain available. Cloud-agent commands must be held in a local durable queue and must not be reported as dispatched until connectivity returns and GitHub acknowledges intake.
- A queued task is not an executing task. Status must distinguish `LOCAL_PENDING`, `QUEUED`, `CLAIMED`, `IN_PROGRESS`, `SUBMITTED`, `TESTED`, and `OWNER_APPROVED`.

## Phase 1 — controlled task intake

The companion workflow `.github/workflows/doma-command-center.yml` accepts only an owner-authored comment on a regular GitHub Issue using:

```text
/doma-task gemini VIDEO-001
/doma-task juno IMAGE-001
/doma-task chatgpt AUDIO-001
```

It creates a separate queue Issue and replies with its URL. It does **not** run an AI model, change source files, grant write access to agents, merge, or deploy. This is intentionally an intake/queue slice, not a claim that agent execution is active.

## Phase 2 — agent dispatch (partially prepared; provider gates remain)

- Add one isolated runner per agent, with a fixed allowlist of agent, task type, and target branch.
- A Gemini queue planner workflow and bounded read-only prompt are now included. It activates only after this PR is reviewed/merged and the owner has configured `GEMINI_API_KEY`; it can comment on a plan but cannot edit files. The separate trusted apply service remains unimplemented.
- Juno remains blocked pending confirmation of its actual supported API/GitHub App interface and owner-approved credentials. Do not invent an endpoint or label the agent connected based on a task file.
- ChatGPT in this conversation can perform supervised repository work during an active session. A persistent autonomous ChatGPT runner requires a separately configured OpenAI API agent and owner-approved credentials/budget; it is not enabled.
- Agent output is a patch/commit on the assigned branch and a Draft PR. No auto-merge or production deploy.

## Phase 3 — offline local queue core (implemented; app integration pending)

`preview/doma-task-queue.js` provides an IndexedDB-backed queue core, stable agent/task IDs, payload size limits, retry handling, and an online event hook. Enqueue uses the IndexedDB primary key's atomic `add` operation so concurrent tabs cannot create duplicate records for the same stable task ID; the store adapter contract therefore requires `get`, `add`, `getAll`, and `put`. Seven Node tests cover offline persistence, acknowledged dispatch, retry, duplicate IDs (including concurrent enqueue), interrupted-dispatch recovery, and invalid/oversized input. The dispatch adapter is deliberately injected: the browser must not contain a GitHub token. The DOMA UI is not wired to this module yet, and an authenticated GitHub intake bridge is still required before automatic cloud sync can be enabled. Local-only app functionality remains usable without network. Cloud agents cannot execute offline.

## Security and acceptance gates

- No secrets in source, Issues, comments, logs, or client storage.
- No changes to `main`, Production, database/RLS/Auth, payments, or paid services.
- No agent may write outside its assigned branch and allowlisted paths.
- Validate command actor and syntax before enqueueing.
- The client queue marks work `QUEUED` only after the injected dispatcher returns an explicit receipt; a failed or ambiguous request remains retryable. Interrupted `DISPATCHING` tasks are retried after reload. This is at-least-once delivery: every dispatch adapter must use the stable task `id` as an idempotency key to prevent duplicate GitHub Issues or agent runs.
- Atomic enqueue prevents duplicate task records across tabs, but cross-tab dispatch claiming/leases are NOT implemented. Two tabs may still attempt to dispatch the same pending record; add an atomic claim/lease with expiry and ownership before enabling real dispatch.
- Test owner vs non-owner, Issue vs PR comment, valid vs malformed command, duplicate/retry behavior, GitHub API failure, and offline-to-online synchronization.
- Do not label the system fully operational until real provider execution, branch patch delivery, automated tests, and owner review are demonstrated.

## Current limitation

This PR now contains the first GitHub intake workflow and a tested, standalone IndexedDB queue core. It still does not activate Gemini/Juno/ChatGPT execution, wire the queue into the DOMA UI, or provide a credential-safe authenticated browser-to-GitHub bridge. Those are explicit next milestones, not hidden assumptions.
