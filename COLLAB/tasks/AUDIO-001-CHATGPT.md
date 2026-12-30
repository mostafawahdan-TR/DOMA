# AUDIO-001 — ChatGPT — Audio capability audit and implementation proposal
Baseline: main @ b1359746b371b0eb06aa3db916b9a67d39211583
Branch: work/audio-chatgpt

1. Read and account for all 80 tracked files at baseline. For binary/minified files record metadata/hash and relevance.
2. Own only audio. Audit mic permissions/capture, STT, TTS, native bridge, voice conversation loop, DOMA_VOICE/DOMA_V56, interruption, shared text context, accessibility, browser support, timeouts, stale callbacks, errors/recovery and tests.
3. Distinguish current browser SR/TTS from true realtime provider speech-to-speech. Do not claim realtime voice; current source marks it blocked pending trusted backend, credentials and owner approval.
4. This first phase is audit-only. Do not edit preview/index.html or shared files. Propose isolated modules and tests that avoid the monolithic frontend, then await integration planning.
5. Provide evidence: baseline SHA, every file read, source paths/line ranges, test commands/environment/raw output, device/browser limits, screenshots/logs, defects and reviewer checklist. Mocks are not real-device proof.
6. Status vocabulary: NOT STARTED / IN PROGRESS / IMPLEMENTED / TESTED / VERIFIED / OWNER APPROVED. A message saying done is not acceptance.
