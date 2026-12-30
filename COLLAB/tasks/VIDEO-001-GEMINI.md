# VIDEO-001 — Gemini — Video capability audit and implementation proposal
Baseline: main @ b1359746b371b0eb06aa3db916b9a67d39211583
Branch: work/video-gemini

1. Read and account for all 80 tracked files at baseline. For binary/minified files record metadata/hash and relevance.
2. Own only video. Distinguish scriptwriting/storyboards/templates from actual video rendering. Search the entire repo for real video provider/worker/model integration, upload/render/download paths, queue/status handling, cancellation, storage, safety, licensing and costs.
3. Reproduce available tests; provide exact commands, environment and raw outputs. Mark mocks/simulations clearly. Do not configure paid APIs, keys, GPU workers, or deploy services.
4. This first phase is read-only. Do not edit preview/index.html or other shared files. Propose an isolated video module and backend contract, exact files needed, realistic provider/model options, licensing/cost/risk, and test plan.
5. Provide evidence: baseline SHA, every file read, source paths/line ranges, logs, provider proof, screenshots where possible, defects and reviewer checklist.
6. Status vocabulary: NOT STARTED / IN PROGRESS / IMPLEMENTED / TESTED / VERIFIED / OWNER APPROVED. A message saying done is not acceptance.
