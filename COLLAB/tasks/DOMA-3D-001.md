# DOMA-3D-001 — Single Runtime Animation Integration

Status: BLOCKED — implementation patch prepared; integration base synchronization requires owner approval
Priority: P1
Coordinator/reviewer: ChatGPT
Implementation owner: ChatGPT — limited claim: `preview/doma-preview-3d-animation.js` only
Shared source of truth: `collab/integration`
Task registration commit: `a785221c13254fec8cd5144311e37403ceff52c9`
Claim commit: `8fa3e43ea8e0174206ed95ffc85113f8cd3f52b9`

## Objective
Deliver one stable DOMA 3D mascot runtime in Preview, based on the original GLB and existing welcome-heart identity. Integrate existing work rather than racing parallel implementations.

## Existing work discovered
- Current `main` at `2a8081deb0a52d72f0f8d446fbbfc0901a4c28f0` contains `preview/doma-preview-3d-animation.js`, `preview/doma-animation-manifest.js`, `preview/doma-3d-lab.html`, and the GLB chunks.
- PR #26 adds a separate real-bone validation page; it is not a second runtime to ship.
- PR #17 contains the collaboration bridge and this task ledger.

## Confirmed defect and prepared correction
At main runtime blob `0f097887a7a46a222da9309a5281ed51665f1eb2`, lines 99–102, the engine adds a sinusoidal value to `root.position.y` every mixer frame. This can accumulate drift. The isolated patch restores `root.position` from captured `base.root.p` on every update and assigns the breathing offset relative to the captured baseline.

Prepared branch: `fix/doma-3d-root-drift-001`
Prepared commit: `91215c41b75ade7d9f671e258dd8d2203333cc8d`
PR: https://github.com/mostafawahdan-tr/DOMA/pull/27

## Integration blocker
The current `collab/integration` branch/PR #17 is based on old main SHA `b1359746b371b0eb06aa3db916b9a67d39211583`. Current main is `2a8081deb0a52d72f0f8d446fbbfc0901a4c28f0`. Consequently PR #27 currently shows the full 185-line runtime file as a new file (`+185`) instead of a one-hunk patch. This is unsafe to merge and has been documented in PR #27 and PR #17 comments.

**Required:** owner approval to synchronize `collab/integration` with current main while preserving bridge/task docs. Then recreate/rebase PR #27 so the diff is only the root-transform correction. PR #27 remains draft and unmerged.

## File ownership
- ChatGPT claims only `preview/doma-preview-3d-animation.js` for the isolated correction.
- `preview/doma-animation-manifest.js`, `preview/index.html`, and all lab files remain unclaimed.
- No two owners may edit the same path concurrently.

## Acceptance criteria
- Original GLB and welcome-heart identity preserved.
- Exactly one authoritative runtime engine.
- Required rig bones validated.
- No cumulative root/limb drift in a 10-minute soak test.
- Seven states (welcome, idle, working, listening, thinking, speaking, celebrating) remain distinct and smooth.
- Stable transitions without transform stacking.
- Reduced-motion behavior, responsive sizing, frame pacing, WebGL/context loss, loader errors, and cleanup verified.
- Desktop and target Android visual evidence captured.
- Settings, History, auth, chat, image, voice, and layout unaffected.
- Tests and screenshots/logs attached; static inspection is not visual verification.

## Safety / release gates
- PR #27 must not merge in its current shape.
- No PR merges, branch resets, cleanup, deployment, production edits, database/auth/payments/secrets/licensing changes without explicit owner approval.
- No completion claim without test evidence.
