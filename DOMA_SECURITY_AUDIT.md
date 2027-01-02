# DOMA Security Audit — 2027-01-02 (Cloud Static Review)

## Scope
Repository: `mostafawahdan-TR/DOMA`  
Audited ref: `main` at `c4b855fc2182e7f2d6a7aa13fe5e697c82be83b5`  
Target: `preview/index.html`, Preview service worker, Supabase gateway source/docs, and existing test harness. This is a source-level review, not a penetration test or live runtime certification.

## Current static measurements
The full Preview HTML was fetched from GitHub and scanned in memory:

| Marker | Count |
|---|---:|
| `innerHTML` | 108 |
| `outerHTML` | 2 |
| `localStorage` | 100 |
| Sanitizer definition pattern | 1 |
| Sanitizer call pattern | 0 |
| `DOMPurify` | 0 |
| `serviceWorker.register` | 0 |
| OpenAI-style `sk-...` key pattern | 0 |
| Supabase Edge Gateway client endpoint references | 0 |

These are literal source counts. They do not prove that each sink is exploitable, nor that zero key-pattern matches proves there are no secrets of other formats.

## Findings and priority

### HIGH — HTML injection sink inventory is not remediated
- Preview has 108 `innerHTML` references and 2 `outerHTML` references.
- A sanitizer definition exists, but the current source scan found zero direct calls to it and zero DOMPurify references.
- The older execution log documents an isolated sanitizer test, but that is not evidence that all current sinks are protected.
- Required action: classify every sink by trust boundary, data provenance, encoding/context, and execution reachability. Prefer DOM construction/textContent for plain text; apply a vetted context-appropriate sanitizer only where rich HTML is required. Add adversarial regression tests for Markdown, history, external research, filenames, settings, and user/provider output.

### HIGH — Service-worker registration/runtime lifecycle is unverified
- `preview/sw.js` exists and declares Preview-scoped caching, but Preview HTML contains no static `serviceWorker.register` reference.
- This may be intentional due to prior reload-loop concerns; do not add registration blindly.
- Required action: verify actual browser registration/controller state, update activation, cache cleanup, offline fallback, and scope using a real browser before changing policy.

### MEDIUM — Browser local storage has a broad footprint
- 100 literal `localStorage` references were found in Preview source.
- Existing security documentation records optional user keys stored locally. No key-like OpenAI token pattern was found in the current Preview source, but this is not a full secret scan.
- Required action: map stored keys, sensitivity, retention, cross-tab behavior, clear/export semantics, and exposure to XSS. Avoid persisting credentials unless necessary; prefer server-side secret storage when an approved backend exists.

### MEDIUM — Supabase Edge Gateway is source-only, not live
- Repository README explicitly says the Edge Function is not deployed.
- Current Preview client contains no reference to `/functions/v1/doma-gateway`.
- Gateway code uses JWT verification and per-isolate in-memory rate limiting; that rate limit is explicitly a soft guard, not billing-grade enforcement. URL validation blocks common private IPv4 ranges but requires a fuller SSRF review (DNS rebinding, IPv6 ranges, redirects, alternate encodings and destination revalidation).
- Required action: keep the gateway unadvertised/unrelied-on until an owner-authorized deployment, configured secrets, hardened SSRF policy, durable rate/quota controls, and authenticated end-to-end tests exist.

### NOT VERIFIED — Authentication, authorization and RLS
- Prior project docs record historical Supabase magic-link and RLS tests, but this cloud source audit did not access the live Supabase dashboard, inspect live policies, or execute authenticated/anonymous requests.
- No current claim is made about present-day RLS correctness, token lifecycle, CORS policy, account sync, or session security.

### NOT VERIFIED — Dependencies, CSP, CORS and upload security
- This review did not perform a complete dependency/SBOM audit, browser CSP evaluation, live CORS tests, upload fuzzing, or penetration testing.
- The Preview source and static hosting environment need separate policy/header and runtime checks.

## Actions not taken
No code/runtime fix, branch merge, production deploy, database migration, RLS change, secret change, paid API activation, or data deletion was performed.

## Acceptance gates
1. Complete sink inventory with source-to-sink classification and no unreviewed dynamic HTML paths.
2. Adversarial XSS regression suite passes against the Preview build.
3. Real-browser service-worker lifecycle verified, with no stale-cache/reload regression.
4. Live Supabase RLS/auth tests independently rerun using authorized test accounts.
5. Gateway SSRF, auth, CORS, request-size, timeout, and durable rate-limit controls reviewed before deployment.
6. Dependency and hosting-header review completed.

## Status
**Overall:** PARTIALLY REVIEWED — launch security is not yet verified.  
**Immediate blocker:** 108 `innerHTML` references / 2 `outerHTML` references remain unclassified, and sanitizer call-site coverage is zero by static scan.
