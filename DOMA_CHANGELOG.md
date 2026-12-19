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
