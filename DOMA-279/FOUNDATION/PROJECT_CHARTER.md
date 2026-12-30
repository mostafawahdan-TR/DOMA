# DOMA-279 Project Charter

## Mission
Turn the authoritative 279 target capabilities into a traceable, secure, testable engineering program, then deliver them as bounded projects without confusing scaffolding, code presence, mocks or UI with working capability.

## Governance
- Owner: project owner has final scope, risk, release and acceptance authority.
- Engineering lead/reviewer: ChatGPT provides architecture, planning, review and evidence analysis as an AI assistant; it is not a legal employee or signatory.
- Local implementer: Juno may perform local engineering tasks only where actual access exists. GitHub assignment/receipt must not be assumed.
- Other agents: use explicit named recipients, bounded tasks and least privilege.

## Delivery principles
1. Import the exact source list before assigning capability names or IDs.
2. Inspect before designing; design before coding; test before claiming.
3. One bounded project at a time, with explicit dependencies.
4. Preview/isolated branch first; production release is a separate owner decision.
5. Keep existing orchestration and integrate rather than create a competing orchestrator.
6. Online-first delivery; define offline behavior per capability.
7. Evidence-backed status only.

## Protected changes
No main/production edits, merge, deploy, database/RLS/migration, authentication, payment/subscription, secrets/API keys, paid provider/GPU, licensing, trademark/brand, destructive cleanup, or reset without separate explicit owner approval.
