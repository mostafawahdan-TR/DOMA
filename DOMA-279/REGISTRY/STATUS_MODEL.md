# Status Model

- NEEDS_MAPPING: source wording/domain not imported.
- NOT_STARTED: mapped, no implementation.
- DISCOVERY: current code/evidence audit underway.
- PLANNED: scoped design and acceptance approved.
- IN_PROGRESS: implementation underway.
- IMPLEMENTED_UNVERIFIED: code exists, verification incomplete.
- TESTING: verification underway.
- BLOCKED: dependency/decision prevents progress.
- PARTIAL: some criteria pass; gaps listed.
- VERIFIED: acceptance criteria pass with reproducible evidence in stated environment.
- DEPLOYED_VERIFIED: verified in named deployed environment with deployment evidence.
- DEPRECATED: owner-approved retirement with replacement notes.

Never infer VERIFIED from UI, code presence, mocks, one unit test, or historical claims. Separate automated, real-provider, browser/device and deployed evidence.
