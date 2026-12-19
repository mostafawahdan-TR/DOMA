# DOMA — Project Status
Last updated: 2026-12-19

## Official project
- Live: https://mostafawahdan-tr.github.io/DOMA/
- Repository: https://github.com/mostafawahdan-tr/DOMA
- Verified 2026-12-19: live `index.html` is byte-identical to the repository copy
  (308,485 bytes, sha256 1a9d35ded7a0ddf55d1ae5d27fb581353e2aaad537d83d3a2dacf10dc629ffc9).

## Architecture today
- Static single-file frontend (`index.html`) on GitHub Pages + `sw.js` + PWA manifest/icons.
- No backend, accounts, database, payments, admin dashboard, or server-side usage limits yet.
- User history/settings/optional provider keys live in browser localStorage (max 120 conversations).

## Working today
- Chat with streaming free engines (Kilo gateway, Pollinations, LLM7) and automatic fallback.
- Optional user keys: Google Gemini, OpenRouter, Groq, custom OpenAI-compatible.
- Conversation history with search, pin, delete; dark/light; Arabic RTL / English LTR.
- Web sources (Wikipedia, DuckDuckGo, Crossref), books, image generation and real-photo search.
- Text-file attachments, voice input (browser speech recognition), text-to-speech.
- PWA install with gold bilingual download button, share button, animated mascot.
- Markdown with tables and code blocks; HTML/JS preview in a sandboxed iframe.

## Implemented locally, not yet deployed (Phase 1+2, awaiting owner approval)
- Service worker caches only same-origin app files; old caches deleted on update.
- Clear warning when device storage for history is full (was silent failure).
- Rename conversations, archive/unarchive with separate Archived section.
- Edit a sent message and resend; Continue button on assistant replies.
- History search also matches message text, not only titles.
- Tested: JS syntax OK; 16 automated behavior tests passed; service-worker logic tested.

## Known limitations
- Attached images are not actually seen by the text engine (honestly disclosed in-app).
- PDF/DOCX/XLSX/PPTX files are attached by name only, not read.
- Projects are pinned conversations, not real folders yet. No external connectors.
- Pollinations fallback sends the prompt in the URL path.
- Free engines can rate-limit; reliability is not guaranteed.
- No math rendering or code syntax highlighting yet.

## Business principle (owner, 2026-12-19)
DOMA is an investment project: revenue is split between supporting the owner and
reinvesting in updates/development, so the product keeps improving stage by stage.
No payments or recurring costs are activated without owner approval.

## Roadmap
1. Audit + stability — done locally, awaiting publish approval.
2. Chat/conversation management — done locally, awaiting publish approval.
3. Secure backend + user accounts (evaluate Supabase / Cloudflare free tiers first).
4. Multi-model integration through the backend with protected keys.
5. Web research, image understanding, document analysis.
6. Memory, personalization, real projects.
7. Subscriptions and payments (provider chosen by owner's country/terms).
8. Admin dashboard and cost management.
9. Performance, security, scalability.
10. Commercial launch.
