# Target Architecture

1. Experience: web/PWA/mobile UI, accessibility, localization, responsive behavior.
2. Application: chat/session lifecycle, intent routing, project workflows and files.
3. Intelligence: orchestration integration, planning, retrieval, tool selection and model/provider adapters.
4. Capability: independent modules mapped to CAP-001..CAP-279.
5. Services: provider gateways, search, media, document processing, storage and notifications.
6. Data: contracts, persistence, synchronization, retention and export/import.
7. Security: identity, authorization, secret boundaries, validation, abuse controls and audit.
8. Observability: structured logs, metrics, traces, health, cost/latency and failure reporting.
9. Quality: unit, integration, contract, browser, device, provider and security tests.

Rules: modular boundaries; no competing orchestrator; explicit REAL/MOCK/LOCAL modes; bounded timeout/retry/cancellation/fallback; no secrets in client bundles/logs/evidence; no DB/RLS changes in this scaffold; each module has owner, capability IDs, dependencies, acceptance tests, failure behavior, telemetry and rollback. Online-first is current delivery priority; document offline behavior per capability.
