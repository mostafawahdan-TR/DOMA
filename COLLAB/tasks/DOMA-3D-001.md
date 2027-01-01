# DOMA-3D-001 — Single Runtime Animation Integration

Status: IN PROGRESS — coordination and source review; implementation owner not yet claimed
Priority: P1
Coordinator/reviewer: ChatGPT
Implementation owner: UNASSIGNED — must be explicitly claimed in this PR thread before editing shared runtime files
Shared source of truth: `collab/integration`
Baseline at registration: `79ced1040e55d5f83a4a5e5243f9535f6c384c39`

## Objective
Deliver one stable, performant, production-quality DOMA 3D mascot runtime in Preview, based on the original GLB and existing welcome-heart identity. Integrate the existing work rather than racing parallel implementations.

## Existing work discovered
- `main:preview/doma-preview-3d-animation.js` already implements a procedural skeletal motion layer and state mapping.
- `main:preview/doma-animation-manifest.js` already maps interaction states to animation clips.
- `main:preview/doma-3d-lab.html` already contains GLB integrity checks, clip checks, animation switching, resize handling, and diagnostic export.
- `main:preview/assets/b64/doma-final-3d-0.js` through `-10.js` exist on main.
- PR #26 (`fix/doma-3d-real-bone-animation`) adds a separate real-bone test page and redirects the lab to it. It is a validation workstream, not yet an integrated runtime.

## Allowed files by workstream
### Runtime owner — only after claim
- `preview/doma-preview-3d-animation.js`
- `preview/doma-animation-manifest.js`
- `preview/index.html` only if a minimal loader/entry-point change is proven necessary and pre-approved in this task thread.

### Validation owner — separate owner, no shared runtime edits
- `preview/doma-3d-lab/index.html`
- `preview/doma-3d-lab/real-bone-test.html`
- focused test files under `tests/` if needed.

No two owners may edit the same path concurrently. Do not modify the root production `index.html`, root service worker, database, auth, payments, secrets, licensing, or deployment configuration.

## Findings / defects to verify
1. In the current main motion layer, root position is incremented by a sinusoidal value each mixer frame (`root.position.y += ...`) rather than being assigned relative to a captured base position. This can accumulate translation/drift. Fix by restoring/assigning from the captured base transform every frame.
2. The current runtime and PR #26 contain separate procedural animation loops/preset definitions. Consolidate diagnostics and behavior; do not ship two competing engines.
3. The current runtime reports that the GLB has no morph targets or eyelid bones; eye blinking is not implemented. Do not fake eye blinking through whole-head rotation. Treat blinking as a separate face-rig/asset capability.
4. Confirm that the first-open welcome state preserves the original heart-hands pose; it must not be rotated away or replaced by a random pose.
5. Check reduced-motion support, state transitions, responsive sizing, frame pacing, WebGL/context loss, loader errors, and cleanup of timers/observers/object URLs.

## Acceptance criteria
- Original GLB and welcome-heart identity preserved.
- Exactly one authoritative runtime motion engine in the main Preview.
- Required rig bones validated before runtime activation.
- No cumulative root/limb drift during a 10-minute soak test.
- All seven states (welcome, idle, working, listening, thinking, speaking, celebrating) visibly distinct but smooth, with no snapping.
- State changes restore from a stable baseline and do not stack transforms.
- Reduced-motion preference honored.
- No uncaught console errors, missing assets, or repeated network failures.
- Stable on desktop and target Android device; capture browser/device evidence.
- Main app Settings, History, auth, chat, image, voice and layout unaffected.
- Tests and screenshots/logs attached to the PR; static inspection alone is not visual verification.

## Workflow / handoff
1. Claim an owner in this file's PR discussion and confirm exact paths.
2. Rebase the task branch on the latest `collab/integration`; report base SHA.
3. Keep PR #26 as isolated validation until its tests are reconciled with the one runtime.
4. Open implementation PR targeting `collab/integration`, not `main`.
5. Reviewer compares changes against current main and this task.
6. Merge only after explicit owner approval.
7. Pull into the owner's Mac worktree and run local Preview/device tests.
8. Production release remains a separate explicit approval gate.

## Prohibited
- No first-to-finish competition or duplicate implementations.
- No editing shared files without a registered owner and file claim.
- No merge, reset, cleanup, deployment, production edits, paid service, or destructive operation without explicit owner approval.
- No claim of completion without test evidence.
