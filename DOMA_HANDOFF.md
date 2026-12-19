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
  route; Supabase tables/grants live, anon access denied. Real email-code
  sign-in and cross-device sync still need the owner's phone test.
- Never send users to GitHub ZIP/source downloads: ordinary users expect one
  link that opens/installs the app. The install guide's ZIP button was removed.
- Publishing = upload changed `index.html` + `sw.js` (+ these three docs) to the
  repo, then verify the live link and cache version bump.

## Next logical step
Owner tests real email-code sign-in on the official link. If the code email
does not arrive (Supabase built-in email is very limited), add Google sign-in
and/or custom SMTP before public launch. Then Phase 4: backend multi-model
routing with protected keys and server-side usage/cost limits.

## Response format for development work (owner request)
1. Current state 2. Proposed improvement 3. Implementation 4. Files
5. Cost 6. Risks 7. Result 8. Next step — simple, practical language.
