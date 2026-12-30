# Engineering Gates and Definition of Done

## Gate 0 — Source mapping
Exact source item and original wording located; item number reconciled; duplicate/overlap check complete.

## Gate 1 — Discovery
Current implementation, docs, tests, runtime paths, provider modes and known risks inspected. Findings cite paths, line ranges, commands or reproducible evidence.

## Gate 2 — Design
Scope, interfaces, data flow, dependencies, failure modes, security/privacy/legal review, telemetry, test plan and rollback documented.

## Gate 3 — Authorization
Owner approval recorded for any protected action or spend. No implied approval.

## Gate 4 — Implementation
Small changes on isolated feature branch; backups for local edits; no unrelated refactors; no main/production edits.

## Gate 5 — Verification
Unit/integration/contract/browser/device/provider/security tests selected by risk. Report exact commands, environment, counts, failures and limitations.

## Gate 6 — Independent review
Reviewer checks source traceability, code diff, tests, security and evidence. Findings must be resolved or explicitly accepted by owner.

## Gate 7 — Acceptance
Only owner can accept scope/release. VERIFIED means all required evidence exists and owner acceptance is recorded. A draft PR is not deployment.
