# Test Strategy

Test selection is risk-based and capability-specific:
- Static analysis and lint
- Unit tests for deterministic logic
- Integration tests across module boundaries
- Contract/schema compatibility tests
- Security tests and abuse cases
- Browser responsive, RTL, accessibility and state-transition tests
- Device/PWA install, update, storage and offline tests
- Provider tests in REAL mode using approved credentials and safe test data
- Resilience tests for timeout, retry, cancellation, malformed responses and provider outages
- Performance/resource tests at stated workload

Every result records commit SHA, exact command, runtime/tool versions, environment, fixtures, pass/fail/skip counts, logs and known limitations. Flaky or skipped tests remain visible. Do not convert a failed test into a pass by weakening assertions.
