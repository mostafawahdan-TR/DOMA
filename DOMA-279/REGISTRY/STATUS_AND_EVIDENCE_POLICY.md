# Status and Evidence Policy

Allowed states:
- NEEDS_MAPPING: original item identity/title/domain not reconciled.
- NOT_STARTED: mapped and scoped, no implementation underway.
- IN_PROGRESS: bounded implementation actively underway.
- BLOCKED: explicit blocker prevents progress.
- PARTIAL: some acceptance criteria pass; remaining criteria and gaps listed.
- VERIFIED: all applicable criteria pass, evidence is linked, independent review is recorded, and owner acceptance is explicit.

Evidence classes:
- E0: assertion only (never sufficient).
- E1: source/code inspection with exact path and relevant lines.
- E2: automated test output with command, environment and result.
- E3: browser/device evidence.
- E4: real-provider or end-to-end evidence.
- E5: independent review and owner acceptance.

Never infer higher evidence from lower evidence. A mock test does not prove a real provider. A browser screenshot does not prove backend authorization. A passing automated test does not prove device behavior. Preserve failed tests and limitations.
