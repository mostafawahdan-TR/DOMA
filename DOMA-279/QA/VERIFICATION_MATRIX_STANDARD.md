# Verification Matrix Standard

For every CAP/project, select applicable tests and mark not applicable with a reason:
- Unit / pure logic
- Integration / module contract
- API contract and schema validation
- Security: XSS/injection, authz, input validation, secret leakage, abuse/rate limits
- Data integrity, retention, deletion and migration safety (only with approval)
- Browser: desktop/mobile, accessibility, RTL/localization
- Device: Android/PWA install/update/offline behavior
- Provider: REAL sandbox/live behavior versus MOCK/LOCAL
- Resilience: timeout, retry, cancellation, fallback, malformed responses
- Performance: latency, memory, resource limits
- Observability: logs, metrics, audit trails, redaction

Record exact commands, versions, environment, test count, pass/fail/skip, logs/artifact references and known limitations.
