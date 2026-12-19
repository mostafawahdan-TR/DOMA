# DOMA — Handoff

## Rules that never change
- DOMA already exists and is published. Never start from scratch, never replace it
  with a separate app, never delete working features without proven necessity.
- Incremental changes only; preserve user data/settings and visual identity.
- No publishing, payments, paid services, or recurring costs without owner approval.
- Low-risk changes the owner requested: implement, test, then show before publishing.
- Never claim a feature works without testing; distinguish implemented / tested / deployed.
- Free-first, low-cost infrastructure; explain any paid dependency and its cost first.
- Revenue principle: part supports the owner, part is reinvested in development.

## Where things are
- Live: https://mostafawahdan-tr.github.io/DOMA/ (GitHub Pages, main branch root)
- Repo: https://github.com/mostafawahdan-tr/DOMA
- Local repo copy: `~/workspace/doma-github/`
- Phase 3 dev copy: `~/workspace/goals/doma/hidden_files/doma-dev-phase3/`
- Owner preview: `~/workspace/goals/doma/files/doma-preview-phase3.html`
- Schema: `supabase/schema.sql` in the Phase 3 dev copy (already run + grants).
- Behavior tests: `/tmp/doma-test/test.js` (jsdom; recreate if /tmp was cleared)

## Current state (2026-12-19)
- Phase 1+2 published 2026-12-19 (commit fac5c0ae), verified live.
- Phase 3 published 2026-12-19 after the owner approved the fastest one-link
  route; Supabase tables/grants live, anon access denied. REAL magic-link
  sign-in verified on the owner's phone 2026-12-19 15:56 and Sync now returned
  'Synced ✓' 15:58. Cross-device pull still untested.
- Engines update published 2026-12-19 (commit f3f700b, cache doma-v11): smart
  routing, engine health memory with 90s cooldown, XLSX/PPTX reading on-device.
  Free vision failed testing, so image understanding is not claimed.
- Never send users to GitHub ZIP/source downloads: ordinary users expect one
  link that opens/installs the app. The install guide's ZIP button was removed.
- Publishing = upload changed `index.html` + `sw.js` (+ these three docs) to the
  repo, then verify the live link and cache version bump.

## Next logical step
Owner pastes the final review prompt to OpenAI/ChatGPT and brings back the reply
for Juno to implement what is correct and flag what is wrong. Before public
launch: Google sign-in and/or custom SMTP (built-in email rate limit is real).
Then Phase 4: backend multi-model routing with protected keys and server-side
usage/cost limits. Owner chose engines/capabilities before Google sign-in.

## Response format for development work (owner request)
12-part format (2026 directive): current state, objective, technical analysis,
proposed solution, implementation, modified files, cost, security/risks, tests,
final result, deployment status, next step — simple, practical language.
