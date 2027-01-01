# DOMA-3D-001 — Single Runtime Animation Integration

Status: IN PROGRESS — ChatGPT claimed coordinator/implementation owner for the isolated root-drift correction only
Priority: P1
Coordinator/reviewer: ChatGPT
Implementation owner: ChatGPT — limited claim: `preview/doma-preview-3d-animation.js` only, on a task branch; no parallel runtime edits authorized
Shared source of truth: `collab/integration`
Baseline at registration: `a785221c13254fec8cd5144311e37403ceff52c9`

## Objective
Deliver one stable, performant DOMA 3D mascot runtime in Preview, based on the original GLB and existing welcome-heart identity. Integrate existing work rather than racing parallel implementations.

## Existing work discovered
- `main:preview/doma-preview-3d-animation.js` already implements procedural skeletal motion and state mapping.
- `main:preview/doma-animation-manifest.js` maps interaction states to animation clips.
- `main:preview/doma-3d-lab.html` already contains GLB integrity checks, clip checks, animation switching, resize handling, and diagnostic export.
- `main:preview/assets/b64/doma-final-3d-0.js` through `-10.js` exist on main.
- PR #26 (`fix/doma-3d-real-bone-animation`) adds a separate real-bone test page and redirects the lab to it. It remains a validation workstream, not a second production runtime.

## File ownership
- ChatGPT currently claims only `preview/doma-preview-3d-animation.js` for a minimal root-transform drift correction on an isolated branch.
- `preview/doma-animation-manifest.js` and `preview/index.html`: unclaimed; do not edit.
- Lab/validation paths in PR #26: unclaimed by ChatGPT; preserve as separate validation workstream.
- Any other agent must claim a separate, non-overlapping file set in this task discussion before editing.
- No one may edit the same path concurrently.

## Confirmed source finding
At main blob `0f097887a7a46a222da9309a5281ed51665f1eb2`, lines 99–102, the runtime executes `root.position.y += Math.sin(t*2.0)*p.breath*factor` every mixer update. This accumulates a sinusoidal offset instead of assigning the position relative to a captured baseline. The capture() helper already records each target bone's base position in `base.root.p`. The safe minimal correction is to set the full root position from the captured baseline plus the current offset each frame, without modifying the original baseline.
The runtime also explicitly reports no morph targets or eyelid bones, so eye blinking is not currently supported by this GLB. Do not fake blinking by rotating the whole head.

## Findings / risks to address
1. Correct cumulative root translation drift using captured base position.
2. Reconcile PR #26's separate test loop/presets with the existing runtime; do not ship duplicate animation loops.
3. Preserve the first-open welcome-heart pose. Do not randomize or replace the welcome identity.
4. Check reduced-motion behavior, transitions, responsive sizing, frame pacing, WebGL/context loss, loader errors, and cleanup.
5. Do not infer visual/device success from static source inspection.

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
- Settings, History, auth, chat, image, voice, and layout unaffected.
- Tests and screenshots/logs attached to PR; static inspection alone is not visual verification.

## Workflow
1. ChatGPT makes only the isolated root-position correction on a branch based on `collab/integration`.
2. Open a PR targeting `collab/integration`, not `main`.
3. Review exact diff and test evidence.
4. Other owners separately validate PR #26 without touching ChatGPT's claimed runtime file.
5. Merge only after explicit owner approval.
6. Pull into the owner's Mac worktree and run Preview/device tests.
7. Production release remains a separate explicit approval gate.

## Prohibited
- No first-to-finish competition or duplicate implementations.
- No unregistered shared-file edits.
- No merge, reset, cleanup, deployment, production edits, paid services, destructive operations, database/auth/payments/secrets/licensing changes without explicit owner approval.
- No claim of completion without evidence.
