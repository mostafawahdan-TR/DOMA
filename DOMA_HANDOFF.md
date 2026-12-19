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
- Phase 1+2 dev copy: `~/workspace/goals/doma/hidden_files/doma-dev-phase1-2/`
- Owner preview: `~/workspace/goals/doma/files/doma-preview-phase1-2.html`
- Patch script: `~/workspace/goals/doma/hidden_files/patch-phase1-2.py`
- Behavior tests: `/tmp/doma-test/test.js` (jsdom; recreate if /tmp was cleared)

## Current state (2026-12-19)
- Live site verified byte-identical to the local repo copy.
- Phase 1+2 published 2026-12-19 (commit fac5c0ae) and verified live; owner phone check pending.
- Publishing = upload changed `index.html` + `sw.js` (+ these three docs) to the
  repo, then verify the live link and cache version bump.

## Next logical step
After owner verifies Phase 1+2 on his phone:
Phase 3 design — secure backend + accounts. Evaluate Supabase and Cloudflare
free tiers (auth, Postgres, row-level security, Workers) with real current
limits/prices checked at that time; present options and costs to the owner
before creating any account or recurring cost.

## Response format for development work (owner request)
1. Current state 2. Proposed improvement 3. Implementation 4. Files
5. Cost 6. Risks 7. Result 8. Next step — simple, practical language.
