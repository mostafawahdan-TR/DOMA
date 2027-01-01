# DOMA — Architecture
Last updated: 2026-12-19
- Frontend: single-file `index.html` on GitHub Pages, PWA (`sw.js`, manifest), Arabic RTL/English LTR, dark/light.
- Orchestration (client): intent detection routes chat/search/images/scripts/code/books/ideas; image intent works from every section; execution-first system prompt.
- Providers: free engines Kilo gateway, Pollinations, LLM7 with health-ranked fallback and 90s cooldown; optional user keys (Gemini/OpenRouter/Groq/custom) stored on device only.
- Backend: Supabase free tier — Auth magic-link, Postgres with RLS (profiles, conversations, usage_events, subscriptions), publishable key only in app.
- Android: native WebView shell (com.mostafawahdan.doma) loading live site with offline fallback, native speech bridge, signed APK via permanent download page.
- Known limits: no server AI gateway yet (no vision, no server usage limits), free email rate limit, Pollinations fallback puts prompt in URL.

2027-01-01 Master execution: Preview published to main; external dependencies remain; pure owner infrastructure not proven.
