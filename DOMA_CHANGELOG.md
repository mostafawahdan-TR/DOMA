# DOMA — Changelog

## Sign-in link fix — published 2026-12-19
Supabase's default email contains a sign-in LINK, not a numeric code (owner's
real test proved it; the 123456 placeholder confused him). DOMA now asks for a
sign-in link, redirects back to the official DOMA URL, parses the returned
session, cleans the URL, and syncs. Numeric code entry remains as a fallback.
Requires Supabase Auth URL Configuration: Site URL and Redirect URL set to
https://mostafawahdan-tr.github.io/DOMA/ (owner step). sw.js cache doma-v9.

## Phase 3 — published 2026-12-19 (owner approved; real sign-in test pending)
- Supabase backend connected (publishable key only; the exposed secret key was
  deleted by the owner and is not used anywhere).
- Settings → DOMA account: email-code sign-in, session, manual sync, sign-out.
- Local-first background conversation sync with merge by updatedAt and
  delete tombstones; existing local history/settings preserved.
- Code syntax highlighting, math rendering, on-device PDF/DOCX text extraction.
- Removed the source-code ZIP download from the install guide: users were
  downloading code folders that do not work as an app. One official link now
  installs DOMA as an app (PWA) — the way ordinary users expect.
- `sw.js` cache bumped to `doma-v8`.
- `index.html` is now 325,852 bytes.
Tests: JS syntax OK for all script blocks and `sw.js`; 8 account/sync mock
tests passed; 7 highlight/math/document tests passed; anon table access
verified denied. Real OTP email delivery + cross-device sync not yet verified.

## Phase 1+2 — published 2026-12-19 (commit fac5c0ae, live verified)
Phase 1 (stability/security):
- `sw.js` rewritten (cache `doma-v7`): caches only same-origin app files,
  never cross-origin API/search/image responses; deletes old caches on activate;
  navigation falls back to cached `index.html` offline.
- `index.html`: `save()` now warns the user once when localStorage is full
  instead of failing silently.

Phase 2 (conversation management):
- `index.html`: rename conversation (modal), archive/unarchive with an
  Archived section in the drawer, edit-and-resend a sent message,
  Continue button on assistant replies, history search matches message text.
- Existing history/settings/keys are preserved (same localStorage key and shape;
  `archived` is an optional new flag).

Tests: JS syntax check passed for all script blocks and `sw.js`;
16 automated behavior tests passed (archive, rename, edit, continue, search,
quota warning); service-worker cache behavior tested with mocks.
Not yet verified on the owner's real phone — owner review pending.

## Live version (before this change)
- Single-file static app on GitHub Pages with PWA install, gold bilingual
  download button, mascot, drawer layout, free engines with fallback,
  optional user provider keys, web sources, image generation/search,
  voice input/TTS, Arabic/English, dark/light.

## 2026-12-19 — Phase 3 sign-in verified on owner's phone
- Owner set Supabase Site URL and Redirect URL to the official DOMA link.
- Free-email rate limit hit during testing (two emails already sent); DOMA now shows an honest rate-limit message (commit d6ee050, live verified byte-identical).
- Owner tapped Sign in in the email and returned to DOMA signed in; Settings shows his email with Sync now / Sign out.
- Still to verify: conversation sync push/pull, cross-device sync. Before public launch: Google sign-in or custom SMTP (built-in email limit is real).

## 2026-12-19 — Smarter engines + more file types
- Smart routing: coding/long tasks go to the stronger free model first; short chat goes to the fastest.
- Engine health memory on-device: success rate + latency order the fallbacks; a failed engine cools down for 90s instead of wasting time on every message.
- New readable attachments: Excel (.xlsx, up to 10 sheets) and PowerPoint (.pptx, up to 60 slides), read on-device like PDF/DOCX.
- Tested: JS syntax of all script blocks; PPTX text-extraction pattern. Real-device file test pending owner. Free vision test failed on both free providers (503/400), so image understanding is NOT claimed.

## 2026-12-19 — No install banner when already installed
- Owner feedback: opening the installed app showed a big "DOMA is installed" banner every time. Removed: home screen and drawer show no install UI when running as the installed app; the gold download button still shows for new visitors in the browser. sw cache doma-v12.

## 2026-12-19 evening
- Image intent from every section, real photos default, where-is-picture follow-up.
- Execution-first system prompt.
- Capability matrix, backlog, architecture, security, test report added.
