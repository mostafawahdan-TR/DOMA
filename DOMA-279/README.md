# DOMA 279 — Capability Engineering Program

An isolated engineering blueprint for DOMA's 279 target capabilities. This does not replace the existing application.

## Non-negotiable rules
- Import the authoritative numbered 279-item list before assigning names or domains.
- A folder, UI, mock, code stub or code presence is not proof that a capability works.
- Reconcile every item against current code, tests, real-provider and device evidence.
- Work one bounded project at a time.
- Preview/isolated tests first. No main/production changes, merge, deploy, DB/RLS/auth changes, paid services, payments, secrets, destructive actions or brand/IP changes without separate owner approval.
- Do not create a competing orchestrator; inspect and integrate with DOMA's existing JS in-app and Python backend orchestrators.

## Structure
- CAPABILITIES/CAP-001..CAP-279: individual work folders.
- REGISTRY: central ledger and import rules.
- WORKSTREAMS/A-J: ten strategic domains.
- FOUNDATION: architecture and engineering standards.
- PROJECTS: project-by-project queue and templates.
- EXECUTION: workflow and agent rules.
- EVIDENCE and QA: traceable verification.
- DECISIONS: architecture and owner decisions.
- BASELINE: historical repository status documents.

## Current truth
The exact numbered source list is not yet imported. Repository status documents inspected 2026-12-30 state they were last updated 2026-12-19; treat them as historical, not current proof. All 279 folders are placeholders with status NEEDS_MAPPING, not completed capabilities.
