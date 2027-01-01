# Observability Standard

Use structured, privacy-aware telemetry with:
- Correlation/request ID and trace context
- Component, operation, environment and version
- Duration, outcome and normalized error code
- Provider mode (REAL/MOCK/LOCAL), provider/model where safe
- Retry count, timeout/cancellation/fallback indicators
- Resource/cost counters where available and approved

Never log API keys, tokens, passwords, raw authentication links, or unnecessary prompt/file contents. Redact personal data. Define sampling, retention, access control and alert thresholds. Telemetry must not alter application behavior or leak sensitive data.

A dashboard or log statement is not proof of reliability; define measurable SLOs only after baseline measurements.
