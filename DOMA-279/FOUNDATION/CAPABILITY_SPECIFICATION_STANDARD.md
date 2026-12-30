# Capability Specification Standard

Every CAP folder must contain a complete, source-grounded specification before implementation begins.

Required sections: source identity and exact wording; user problem; scope and exclusions; functional/non-functional requirements; user flows; architecture/module boundary; data contracts; dependencies; provider mode; security/privacy; legal/licensing/provider terms; failure behavior; observability; implementation plan; acceptance tests; evidence; status history; decisions and blockers.

Never invent a capability title, feature behavior, priority, provider, API, legal permission or completion state. If unknown, mark PENDING and identify the evidence needed to resolve it. Keep the exact source quotation and a traceable source location.

Implementation gate: mapping complete + design review + required owner approval. Verification gate: tests and evidence complete + independent review. VERIFIED requires explicit owner acceptance for the program register.
