# DOMA Collaborative Engineering — Operating Model
Date: 2026-12-30
Repository: mostafawahdan-tr/DOMA
Baseline: main @ b1359746b371b0eb06aa3db916b9a67d39211583
Preview reference: https://mostafawahdan-tr.github.io/DOMA/preview/?v=143

## Non-negotiable controls
- GitHub main is the protected reference baseline. Do not commit to main.
- Production deployment, merges, paid services, provider keys, database/RLS/migrations, destructive cleanup, and mascot/brand changes require explicit owner approval.
- Work only in the assigned branch and owned files. Do not edit another workstream's files.
- Never claim completion from a status message. Completion requires reproducible tests, raw evidence, working behavior, and independent review.
- Preserve current working behavior and user data. No replacing the app or creating a parallel orchestrator.
- Online-first priority. Keep PWA/local storage/offline compatibility intact; offline feature expansion follows online stabilization.

## Workstream allocation (initial audit before implementation)
### IMAGE — Juno
Branch: work/image-juno
Primary scope: local/doma-local-image.js; server/doma-image-worker/**; image-generation sections and integration points in preview/index.html.
First deliverable: complete file inventory/read of all tracked repo files, then image path map (intent -> router -> provider -> result -> download/error), licensing/cost/security review, provider availability proof, tests and evidence.
No paid GPU deployment, API key, model license change, or image-worker deployment without owner approval.

### VIDEO — Gemini
Branch: work/video-gemini
Primary scope: video studio UI and script-routing sections in preview/index.html; identify any existing video worker/provider code across the repository before proposing additions.
First deliverable: read-only full-repository audit and evidence-backed capability statement. Explicitly distinguish script writing/storyboards from actual video rendering. Propose architecture, model/license/cost, backend/worker requirements, and test plan.
Do not implement by modifying preview/index.html until file ownership is reassigned and a dedicated module boundary is agreed.

### AUDIO — ChatGPT
Branch: work/audio-chatgpt
Primary scope initially audit-only: browser microphone/STT, speechSynthesis/TTS, DOMA_VOICE, DOMA_V56 voice session state, and voice diagnostics in preview/index.html; relevant voice tests.
First deliverable: map current audio behavior, known blockers, race/error cases, browser/device limits, and propose a modular implementation plan. Do not edit the monolithic preview/index.html in parallel with other agents. Implementation begins only after an isolated module/test boundary is prepared.

## Shared read requirement
Each agent must read all 80 tracked files listed in the repository tree at the baseline commit, including documentation, tests, code, and assets. For binary/minified assets that cannot be meaningfully read as text, record path, type, size, hash, and why it is or is not relevant. Report every file; do not silently skip files. The independent reviewers must cite exact paths, line ranges, commit SHAs, test commands, raw outputs, and screenshots/logs where applicable.

## Acceptance gate — required for every task
1. Scope and baseline commit recorded.
2. Code diff limited to assigned files; no unapproved dependencies or secrets.
3. Automated tests: command, environment, raw output, pass/fail counts.
4. Real-provider proof where applicable; mocks/simulations are labelled and never substituted for real execution.
5. User-visible behavior demonstrated with reproducible steps and screenshots/logs.
6. Failure, timeout, retry, cancellation, fallback, and permission cases tested as relevant.
7. Independent review by another agent; findings resolved or explicitly accepted.
8. Owner approval before merge/deploy or any protected action.

## Required report format
- Task ID / agent / branch / baseline SHA
- Files read (all 80) and files changed
- Objective and implementation details
- Test command + environment + complete raw output
- Real-provider vs mock distinction
- Screenshots/logs/evidence links + hashes where applicable
- Known defects and unresolved risks
- Independent reviewer + findings
- Acceptance status: NOT STARTED / IN PROGRESS / IMPLEMENTED / TESTED / VERIFIED / OWNER APPROVED
- No task may be labelled VERIFIED without the evidence above.

## Current verified baseline findings (from main)
- Repository recursive tree: 80 files, 13 directories; tree response was not truncated.
- preview/index.html is 2,866,746 characters; SHA/blob: 86871e557a63a9f7952fe213c33cf363af6e7fad.
- local/doma-local-image.js uses WebGPU and sd-turbo; its own header flags the SD-Turbo weights as non-commercial research licensed.
- server/doma-image-worker/modal_app.py describes FLUX.1-schnell on Modal; deployment requires owner account and budget approval; deployment is not established by source code alone.
- preview/index.html image fallback calls Pollinations; optional local and owner endpoint paths also exist.
- Voice code uses browser SpeechRecognition/native bridge and speechSynthesis. The code explicitly marks realtime provider voice BLOCKED pending trusted backend, key, and owner approval; owner-device mic/speaker behavior remains unverified.
- No video rendering worker/provider has yet been established by this initial source scan. Video studio/script UI is not proof of video generation.
- supabase/functions/doma-gateway/index.ts says it is not deployed yet; do not treat its routes as live.

This document is a collaboration contract, not proof that any agent has read all files or that any feature is complete.
