# DOMA Capability Activation & Verification Contract
Baseline reviewed: main @ b1359746b371b0eb06aa3db916b9a67d39211583
Date: 2026-12-31

## Meaning of "activated"
A capability is NOT activated because a button, prompt, mode, function, skill record, folder, provider name, or mock exists.

A capability may be marked **VERIFIED / ACTIVE** only when all gates below pass against a recorded source revision:
1. **User journey works:** a real user input reaches the intended capability and produces the expected usable output in Preview.
2. **Real integration is identified:** actual provider/local engine and configuration are identified. Mocks, demos, fallbacks, and external links are explicitly labelled.
3. **Behavior is measured:** record start, first response, completion, timeout, retries, cancellation, and error recovery in milliseconds/seconds. Report p50/p95 across repeated runs; do not invent timing targets or measurements.
4. **Output quality is checked:** fixed Arabic and English test prompts, expected properties, source/citation checks where relevant, and a human review sample.
5. **Failure behavior works:** provider offline, timeout, malformed response, rate limit, empty result, permission denied, cancellation, reload/offline recovery.
6. **Security and permissions pass:** untrusted content, secrets, file access, external calls, and owner-only actions are tested.
7. **Regression evidence exists:** automated test command + raw CI result, Preview/browser test, and device test when device-specific.
8. **Evidence is attached:** exact commit, environment/browser/device, test data, run IDs, measurements, screenshots/logs, known limitations, reviewer and date.

A single green unit-test workflow proves only the code path covered by that workflow. It does not prove an entire capability or live external provider.

## Required status vocabulary
- **NOT MAPPED** — original capability requirement has not been reconciled.
- **NOT IMPLEMENTED** — no implementation found.
- **UI ONLY** — visible mode/button, no complete working journey proven.
- **DEMO / MOCK** — simulated output or hard-coded sample.
- **IMPLEMENTED, NOT VERIFIED** — implementation exists; acceptance gates incomplete.
- **VERIFIED IN TEST** — named automated tests pass, scope explicitly limited to those tests.
- **VERIFIED IN PREVIEW** — real Preview user journey passed with evidence.
- **VERIFIED ON DEVICE** — device/browser journey passed with evidence.
- **ACTIVE** — all required gates pass, including live provider/local integration and recovery.
- **BLOCKED** — missing credentials, service, hardware, permission, source requirements, or owner approval.

Never use a single generic "done" checkbox. Record separate implementation, test, Preview, device, and activation fields.

## Per-capability record (required for each of the 279)
| Field | Required evidence |
|---|---|
| ID and original requirement | Exact source-list wording; no invented title |
| User intent / input | At least 3 Arabic and 3 English representative prompts |
| Expected behavior | Observable output and acceptance assertions |
| UI entry point | Exact control/mode and event handler |
| Execution path | Exact functions/modules, in call order |
| Runtime/provider | Real provider/local model/mock; version and configuration (never expose secrets) |
| Dependencies | Network, browser API, storage, GPU, backend, permissions |
| Timing | N repeated runs; p50/p95; first-token/first-result and total duration; timeout/retry |
| Quality | Pass/fail rubric, factual/source correctness, human review |
| Failure/recovery | Offline, 4xx/5xx, rate-limit, malformed/empty response, cancel, retry |
| Security | Prompt injection, XSS, file boundaries, permission and secret checks |
| Evidence | Commit SHA, test name/result, CI run, Preview/device proof, logs/screenshots |
| Owner/reviewer | Reviewer, date, remaining defect, approval |

## Measurement protocol
- Capture monotonic elapsed time for queue wait, provider start, first byte/first token/first result, rendering, and full completion separately.
- Run at least 10 repetitions per provider/configuration for a baseline; report p50 and p95, sample count, failures, and environment. For flaky or costly providers, disclose smaller sample sizes rather than fabricate a result.
- Record cold vs warm runs and cache hits separately.
- Record retry count and cumulative wait; cancellation must stop timers/network work where supported.
- Latency targets are product decisions. First measure the real baseline, then agree thresholds per capability class.

## Initial repository evidence map (main baseline)
This is a source inspection, not a runtime acceptance result.

| Capability family | Evidence found in source | Initial status | What remains to prove |
|---|---|---|---|
| Conversation / answer | Chat mode and provider gateway code exist in `preview/index.html`; historical test report exists. | IMPLEMENTED, NOT VERIFIED | End-to-end Arabic/English prompt set, provider fallback, factual quality, latency and failure tests on current Preview. |
| Web research | `webSearch` aggregates Wikipedia Arabic/English, DuckDuckGo, optional Google News RSS and Crossref; source cards render links. | IMPLEMENTED, NOT VERIFIED | Live source correctness, query intent, citations, timeout/failure, latency and repeatability. |
| Books / study | Open Library and Internet Archive search functions return real catalog records and links. | IMPLEMENTED, NOT VERIFIED | Search-to-open journey, book availability/access rights, empty/error handling, source metadata and measured timings. |
| Image search | Openverse, Wikimedia/Wikipedia image search paths exist. | IMPLEMENTED, NOT VERIFIED | Live query/display, attribution/license checks, broken image fallback and device tests. |
| Image generation | Pollinations path exists; optional local WebGPU engine and optional owner Modal endpoint are wired behind settings. | IMPLEMENTED, NOT VERIFIED | Confirm which provider actually runs in Preview/device; worker deployment/health, WebGPU hardware compatibility, image quality, rate-limit, cancellation and latency. A worker source file is not proof it is deployed. |
| Writing / scripts | Writing and script modes and prompt paths exist. | IMPLEMENTED, NOT VERIFIED | Task-specific acceptance sets, output quality, long-form continuity, formatting/export and latency. |
| Coding | Code mode and static `DOMA_CODE_INTEL` exist. Static analysis is explicitly limited to supplied source text. | IMPLEMENTED, NOT VERIFIED | Real coding journey, syntax/build/test execution in an authorized workspace, project file generation, preview, security and regression. |
| Website creation | `websiteDemo()` creates a hard-coded plan, placeholder file names, sample HTML, and a synthetic static-analysis check. | DEMO / MOCK | Replace demo with real project workspace, generated files, live preview, test/build, persistence/export and owner-approved deploy flow. |
| Audio / voice | Browser speech recognition/speech synthesis path exists; no true backend realtime speech-to-speech proof in inspected baseline. | IMPLEMENTED, NOT VERIFIED | Real mic/STT/TTS device tests, interruption, latency, permissions, fallback and recovery. |
| Video | Scriptwriting mode exists. No actual render/provider/worker pipeline was proven by this source inspection. | UI / SCRIPT ONLY | Keep lower priority if desired; later prove real render/export pipeline. |
| Blackmagic / Magenta | No matching integration identifiers were found in the inspected main Preview source. | NOT VERIFIED / NOT FOUND IN BASELINE | Identify exact product/feature and source branch/device change; verify connection and end-to-end workflow before claiming activation. |
| Command Center / agent dispatch | Separate PRs add queue and lease code; intake workflow currently queues GitHub issues and explicitly does not dispatch to providers. | IMPLEMENTED, NOT VERIFIED | Provider runner, authenticated adapter, real agent response, artifacts, retries, observability and owner-approved execution. |

## Release / safety rules
- Preview first. No Production deployment or merge from this audit without explicit owner approval.
- No credentials, paid providers, database/RLS/auth/payments, destructive actions, or external deployments without separate owner approval.
- Do not call the 279 placeholders completed. Import the authoritative original 279-item list before assigning IDs to product capabilities.
