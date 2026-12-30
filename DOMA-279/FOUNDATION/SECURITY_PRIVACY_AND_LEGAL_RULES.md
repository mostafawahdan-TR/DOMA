# Security, Privacy, Legal and Provider Rules

- Minimize collection and retention; document purpose, data classes, retention and deletion behavior.
- Never commit credentials, tokens, private keys, personal records or secrets. Do not request secrets in chat or issue comments.
- Validate and encode untrusted input; prevent HTML/script injection, path traversal, SSRF, unsafe file parsing and privilege escalation.
- Enforce authorization server-side; client UI state is not an access-control boundary.
- Document threat model, trust boundaries, abuse controls, audit events and incident response.
- Distinguish REAL provider calls from MOCK fixtures and LOCAL-only behavior in code, UI, logs and tests.
- Record provider terms, rate limits, data handling, geographic constraints and licensing before integration.
- Do not use paid services, paid APIs, GPU services, payment processors or create new spend without explicit owner approval.
- Do not change database schema, RLS, auth, payments or subscriptions without explicit owner approval.
- Respect third-party licenses, attribution, copyright and existing project IP. No blanket ownership claims over third-party/open-source materials.
- Security findings are blockers until triaged; never suppress tests or weaken controls to get a green result.
