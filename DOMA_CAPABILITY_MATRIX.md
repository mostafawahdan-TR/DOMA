# DOMA — Capability Matrix
Last updated: 2026-12-19. Status = real implementation only.

| Capability | Status | Evidence / limit |
|---|---|---|
| Arabic/English chat, streaming, stop/regenerate/continue/edit | Working | Live app; free engines Kilo/Pollinations/LLM7 with fallback |
| Execution-first behavior | Working | System prompt updated 2026-12-19; image intent routes from any section |
| Web search with sources | Working | Wikipedia/DuckDuckGo/Crossref sources with links |
| Image generation | Working | Pollinations image; subject accuracy varies |
| Real image search | Working | Openverse + Wikimedia; "عايز صورة X" defaults to real photos |
| Image understanding | Not available | Free vision tested 2026-12-19, failed; app discloses honestly |
| Image editing | Not available | Needs vision/edit provider |
| Voice input | Implemented, device test pending | Web SpeechRecognition; native Android bridge in APK v1.1+ |
| Text-to-speech | Working | Browser speech synthesis |
| Live voice conversation | Not available | Not advertised |
| PDF/DOCX/XLSX/PPTX/TXT reading | Working | On-device extraction; scanned PDFs have no text |
| Document/spreadsheet generation | Partial | Download replies as files; no native XLSX/PPTX generation yet |
| Code generation + highlighting | Working | Sandboxed HTML/JS preview only; no server code execution |
| Accounts + sync | Working | Supabase magic-link, RLS; free email rate limit; Google sign-in pending |
| Memory/projects | Partial | Pinned conversations; no user-controlled long-term memory yet |
| Payments/subscriptions | Not available | No payment activation without owner approval |
| Android app | Working, sideload | APK v1.4 targetSdk 36; Play Protect scan prompt outside store |
| iOS app | Not available | Web/PWA only |
