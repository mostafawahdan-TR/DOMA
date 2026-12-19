# DOMA — Project Status
Last updated: 2026-12-19

## Official project
- Live: https://mostafawahdan-tr.github.io/DOMA/
- Repository: https://github.com/mostafawahdan-tr/DOMA
- Current `index.html`: 330,745 bytes, sha256 ec699d835d7d4ca07b5ef09eb979028e255b4a2fbb2bbf7c5a3335792a7c518f. Service worker cache `doma-v11`.

## Architecture today
- Static single-file frontend (`index.html`) on GitHub Pages + `sw.js` + PWA manifest/icons.
- Supabase backend (free tier): email magic-link sign-in, Postgres tables with row-level
  security (profiles, conversations, usage_events, subscriptions). Only the
  publishable key is in the app; no secret key anywhere in code or repo.
- No payments, admin dashboard, or server-side usage limits yet.
- Local-first: history/settings live in browser localStorage (max 120 conversations)
  and sync in the background to the signed-in user's Supabase rows.

## Working today
- Chat with streaming free engines (Kilo gateway, Pollinations, LLM7) and automatic fallback.
- Optional user keys: Google Gemini, OpenRouter, Groq, custom OpenAI-compatible.
- Conversation history with search, pin, delete; dark/light; Arabic RTL / English LTR.
- Web sources (Wikipedia, DuckDuckGo, Crossref), books, image generation and real-photo search.
- Text-file attachments plus real PDF/DOCX/XLSX (up to 10 sheets)/PPTX (up to 60 slides) text extraction on-device,
  voice input (browser speech recognition), text-to-speech.
- Code syntax highlighting and math rendering in replies.
- PWA install with gold bilingual download button, share button, animated mascot.
- Markdown with tables and code blocks; HTML/JS preview in a sandboxed iframe.

## Phase 1+2 — published 2026-12-19 (commit fac5c0ae, owner approved, live verified)
- Service worker caches only same-origin app files; old caches deleted on update.
- Clear warning when device storage for history is full (was silent failure).
- Rename conversations, archive/unarchive with separate Archived section.
- Edit a sent message and resend; Continue button on assistant replies.
- History search also matches message text, not only titles.
- Tested: JS syntax OK; 16 automated behavior tests passed; service-worker logic tested.

## Phase 3 — published 2026-12-19 (owner approved the fastest one-link route)
- DOMA account in Settings: passwordless email magic-link sign-in via Supabase Auth.
- Background conversation sync (push/pull/merge, delete tombstones), manual
  "sync now" and sign-out; sign-out keeps chats on the device.
- Database schema + authenticated grants run by the owner in Supabase SQL Editor;
  anon access verified denied (401) on all four tables.
- Install guide no longer offers a source-code ZIP download (it confused users
  into downloading code folders); one official link installs DOMA as an app.
- Service worker cache since bumped to `doma-v11`.
- Tested: JS syntax OK; 8 account/sync mock tests and 7 highlight/math/document
  tests passed. REAL sign-in verified on owner's phone 2026-12-19 15:56 (Site/Redirect URL set, Sign in link returned him signed in); Sync now returned 'Synced ✓' 15:58. Cross-device pull still untested.
- Supabase free-tier caveats: project pauses after ~a week idle; built-in auth
  email is very limited — custom SMTP or Google login needed before public launch.

## Known limitations
- Attached images are not actually seen by the text engine (honestly disclosed in-app).
- Scanned PDFs have no extractable text. Real-device XLSX/PPTX test pending owner.
- Projects are pinned conversations, not real folders yet. No external connectors.
- Pollinations fallback sends the prompt in the URL path.
- Free engines can rate-limit; reliability is not guaranteed.

## Business principle (owner, 2026-12-19)
DOMA is an investment project: revenue is split between supporting the owner and
reinvesting in updates/development, so the product keeps improving stage by stage.
No payments or recurring costs are activated without owner approval.

## Roadmap
1. Audit + stability — published 2026-12-19.
2. Chat/conversation management — published 2026-12-19.
3. Secure backend + user accounts — Supabase, published 2026-12-19; real sign-in + sync verified on owner's phone. Google sign-in/custom SMTP still needed before public launch (built-in email rate limit hit in testing).
4. Multi-model integration through the backend with protected keys.
5. Web research, image understanding, document analysis.
6. Memory, personalization, real projects.
7. Subscriptions and payments (provider chosen by owner's country/terms).
8. Admin dashboard and cost management.
9. Performance, security, scalability.
10. Commercial launch.

## Engines/capabilities update — published 2026-12-19 (commit f3f700b, live verified)
- Smart routing: coding/long tasks to the stronger free model first; short chat to the fastest.
- Engine health memory on-device (success + latency); failed engine cools down 90s.
- XLSX/PPTX readable on-device. Free vision tested and failed (503/400), so image understanding is NOT claimed.
- Final independent-review prompt prepared for the owner to paste to OpenAI/ChatGPT: `DOMA-FINAL-REVIEW-PROMPT-2026-12-19.md` (goal files). No email or secret key inside it.
