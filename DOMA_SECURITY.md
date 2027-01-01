# DOMA — Security
Last updated: 2026-12-19
- No secret keys in frontend/repo; exposed Supabase secret was deleted 2026-12-19, none recreated.
- RLS on all tables; anon access verified denied (401); authenticated grants only.
- Service worker caches same-origin app files only.
- HTML/JS preview sandboxed. File extraction on-device.
- Open risks: optional user keys in localStorage; Pollinations prompt-in-URL fallback; no automatic backups on free plan; signing keystore needs owner backup (never via chat).

2027-01-01 Sanitizer/Markdown XSS local tests pass; all innerHTML paths not yet reviewed.
