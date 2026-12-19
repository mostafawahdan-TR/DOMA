# DOMA — Changelog

## Unreleased (local, awaiting owner approval to publish) — 2026-12-19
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
