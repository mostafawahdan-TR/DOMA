# IMAGE-001 — Juno — Image capability audit and implementation proposal
Baseline: main @ b1359746b371b0eb06aa3db916b9a67d39211583
Branch: work/image-juno

1. Read and account for all 80 tracked files at baseline. For binary/minified files record metadata/hash and relevance instead of pretending to parse them.
2. Own only the image workstream. Audit image intent routing, generation, image search, vision/OCR, download/display, local WebGPU path, Modal worker, gateway integration, licensing, cost, safety, error/fallback and cancellation.
3. Reproduce tests locally where possible. Report exact commands, environment, raw outputs and clearly label mocks vs real providers. Do not deploy Modal, add paid services, use keys, or change licensing.
4. Do not edit preview/index.html in this first audit phase. Propose an isolated module boundary and exact file list for implementation. If implementation is later approved, avoid shared monolith edits unless assigned.
5. Provide evidence: baseline SHA, every file read, source paths/line ranges, test logs, provider proof, screenshots, known defects, and a reviewer checklist.
6. Status vocabulary: NOT STARTED / IN PROGRESS / IMPLEMENTED / TESTED / VERIFIED / OWNER APPROVED. A message saying done is not acceptance.
