# DOMA Shared Workflow Bridge

Status: PROPOSED — owner review required
Purpose: prevent duplicate work and keep ChatGPT, Juno, Gemini, and the owner's Mac worktree aligned through one auditable GitHub source of truth.

## 1. Sources of truth

- GitHub repository: mostafawahdan-tr/DOMA.
- `main`: protected production-bound baseline. Do not use it as a direct work branch.
- `collab/integration`: shared integration branch for approved, reviewed work before it is brought into the owner's local Preview worktree.
- The owner's Mac worktree remains the authoritative place for local, uncommitted work and final Preview verification.
- A local change is not visible to other agents until it is committed and pushed, or explicitly shared as a patch/file.
- A cloud agent's change is not part of the owner's Mac worktree until it is reviewed, merged into `collab/integration`, and pulled/applied locally.

## 2. Mandatory task lifecycle

1. **Register**: create/update one task record under `COLLAB/tasks/` with task ID, objective, owner, exact allowed files, base branch/SHA, dependencies, exclusions, and acceptance tests.
2. **Claim**: one implementation owner per task. Record the owner and status before editing. Maximum two parallel tasks, and never two tasks editing the same file.
3. **Sync**: before editing, the implementer must fetch the repository and base their task branch on the latest `collab/integration`. Report the exact base SHA.
4. **Implement**: work only within the task's allowed file list. Do not recreate files or reimplement existing features before checking the current branch and task ledger.
5. **Handoff**: push a task branch and open a Pull Request targeting `collab/integration`. If GitHub push/PR is unavailable, deliver a unified diff/patch plus changed files and exact base SHA; do not claim the work is integrated.
6. **Review**: ChatGPT reviews the PR diff against the task, current integration branch, and acceptance criteria. Gemini may provide independent review. Review is not approval to deploy.
7. **Integrate**: merge only after review and explicit owner approval. Record merge commit SHA and changed paths in the task record.
8. **Local verification**: owner updates the Mac worktree from `collab/integration`, resolves any local divergence deliberately, and runs the Preview tests. No one overwrites uncommitted local changes.
9. **Release**: Production deployment is a separate owner-approved operation. Never deploy from a task branch or directly from `collab/integration`.

## 3. Required preflight before every task

Every agent must first report:
- repository and current branch;
- current HEAD SHA;
- whether the working tree is clean or has uncommitted changes;
- the task record and allowed file list;
- whether the requested feature already exists;
- files/paths inspected before proposing implementation.

If the agent cannot access GitHub or the shared branch, it must stop and say so. It must not silently work from an unknown or stale copy.

## 4. Required handoff evidence

Every implementation handoff must include:
- task ID, base SHA, head SHA, and PR URL (or patch);
- exact changed file paths and a concise change summary;
- commands run and raw test results;
- screenshots or runtime evidence when UI behavior changes;
- known limitations and explicit mock-vs-real provider distinctions;
- confirmation that no out-of-scope files, production files, secrets, database, payment, licensing, or deployment settings were changed.

"Done" without evidence is not acceptance. Status values:
NOT STARTED / IN PROGRESS / IMPLEMENTED / TESTED / VERIFIED / OWNER APPROVED.

## 5. Shared-file and conflict rules

- One active implementation owner per file at a time.
- `preview/index.html` is a shared/high-conflict file: no parallel edits. Any work touching it must be registered and coordinated first.
- Before editing a shared file, the implementer must compare it with the latest `collab/integration` version and report the exact current SHA.
- Never replace a whole file from a stale copy. Prefer a minimal diff.
- Never reset, clean, delete backups, or discard local changes without explicit owner approval.
- Keep Preview isolated. Do not modify root production `index.html` or root `sw.js` for Preview tasks.

## 6. Visibility contract

ChatGPT can inspect committed GitHub content and connected GitHub PRs/branches. It cannot automatically see the owner's uncommitted Mac files or a private cloud workspace that has not been shared.
Juno/Gemini can see only the environments and repository content actually connected to them. A message, instruction, or task file does not itself grant filesystem access.
The task ledger and PRs are the shared record. Any work not committed/pushed or handed off as a patch remains outside the shared view.

## 7. Current bridge state

This document is a workflow contract on `collab/integration`; creating it does not merge existing work or connect a remote agent's filesystem to the Mac.
Before adopting it, the owner and agents must confirm they can read this branch. Existing local changes and Juno's existing cloud changes must be inventoried separately and reconciled by SHA/diff before integration.
