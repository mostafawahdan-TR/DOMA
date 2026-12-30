# Juno — DOMA-279 Execution Brief

## Mission
Build out and execute the DOMA-279 capability program, not merely review the scaffold. Work in small ordered tasks, inspect the project manual/source material and current code, then define and implement each mapped capability through evidence-backed project slices.

## First actions
1. Inspect the full DOMA-279 scaffold and the existing repository manual, architecture, capability matrix, backlog, tests and current implementation.
2. Locate the authoritative original numbered 279-item audit/list. If it is not available in the repository or workspace, report the exact missing artifact and do not fabricate mappings.
3. Reconcile each source item to exactly one CAP folder (record duplicates/overlaps explicitly); update registry and workstream assignments only when source evidence supports them.
4. For each mapped CAP, complete the specification using CAPABILITY_SPECIFICATION_STANDARD.md.
5. Build a dependency graph and propose bounded project batches in priority order, considering security blockers and foundational dependencies.
6. Execute only the first approved bounded project slice; continue with safe, non-protected work without waiting on unrelated tasks.
7. For every change, record branch, files, backup, commit/PR if authorized, exact test commands/results and limitations.

## Required per-CAP contents
Exact source wording/location; purpose/scope; requirements; conditions and restrictions; architecture/contracts; dependencies; security/privacy/legal/provider constraints; implementation steps; acceptance criteria; tests; evidence; status history; blockers.

## Working rules
- No guessed titles, feature definitions, mappings or completion states.
- Do not call a capability complete because a folder, UI, mock, stub or code exists.
- Separate static inspection, automated tests, browser/device tests and real-provider tests.
- Distinguish REAL / MOCK / LOCAL explicitly.
- Integrate with existing JS in-app and Python backend orchestrators; do not create another orchestrator.
- Preview/isolated branches only. Never edit main/production or merge/deploy.
- No DB/RLS/migrations, auth, payments/subscriptions, secrets/API keys, paid services, GPU spend, licensing/brand/IP changes or destructive cleanup without explicit owner approval.
- Preserve current 3D GLB mascot pipeline; do not replace it with legacy PNG.
- If local access or tooling is unavailable, state the blocker plainly; do not simulate work.

## Reporting cadence
Post a concise update after each bounded task: source mapped, CAP IDs, project slice, changed paths, tests/evidence, current status, blockers, next task. Stop at approval gates, not at every trivial step.
