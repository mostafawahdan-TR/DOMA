# Module Lifecycle and Contract

Each capability implementation should follow this lifecycle:

1. **Proposed** — source item mapped and scope written.
2. **Designed** — interface, dependencies, security and failure behavior reviewed.
3. **Authorized** — owner approvals obtained for protected actions.
4. **Implemented** — isolated module change with minimal surface area.
5. **Integrated** — connected through documented contracts.
6. **Verified** — applicable tests and evidence recorded.
7. **Accepted** — owner acceptance recorded.
8. **Maintained / Deprecated** — versioning, migration and retirement rules documented.

Every module declares: stable identifier; mapped CAP IDs; purpose; public interface; inputs/outputs; data classification; permissions; dependencies; configuration; REAL/MOCK/LOCAL modes; timeout/retry/cancellation; errors; telemetry; tests; version compatibility; rollback; owner/reviewer.

Avoid hidden global state, undocumented cross-module imports and circular dependencies. Breaking contract changes require a migration plan and compatibility tests.
