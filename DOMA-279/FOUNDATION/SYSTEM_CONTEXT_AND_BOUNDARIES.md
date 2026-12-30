# System Context and Boundaries

## Purpose
Define how DOMA subsystems relate without claiming every target capability is implemented.

## Logical layers
1. Experience: PWA/web/mobile shell, chat composer, navigation, accessibility and localization.
2. Session/application: conversation lifecycle, context assembly, user preferences, files and task workflows.
3. Intelligence integration: existing in-app JS orchestration and Python backend orchestration; routing, planning and tool selection.
4. Capability modules: independently specified units mapped to verified CAP records.
5. Adapters/services: model providers, search, media, document parsers, storage and notifications.
6. Data: persistence, synchronization, retention, export/import and audit.
7. Security plane: identity, authorization, secret handling, validation, abuse prevention and audit.
8. Operations: logs, metrics, traces, health, cost and failure reporting.

## Boundary rules
- Do not introduce a competing orchestrator or duplicate routing authority.
- UI must call application contracts, not reach into provider SDKs directly.
- Provider adapters must not own conversation state or user authorization.
- Capability modules must not bypass security/data contracts.
- Backend authorization is authoritative; hiding a UI control is not authorization.
- Every external dependency must have an owner, purpose, data classification, failure contract and removal strategy.
- Actual implementation boundaries must be confirmed by code inspection before refactoring.
