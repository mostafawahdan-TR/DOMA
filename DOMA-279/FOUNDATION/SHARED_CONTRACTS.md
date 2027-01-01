# Shared Contracts (design-only)

Define and version: CapabilityDescriptor (stable ID/title/domain/status/dependencies/risk/owner); ProviderDescriptor (identity, mode, operations, limits, cost, health); RequestContext (request/session/project IDs, locale, cancellation, deadline, trace); ResultEnvelope (typed result, source/provider/mode/warnings/timing/errors); EvidenceRecord (claim, test layer, environment, commit/build, timestamp, result, artifact); SecurityDecision (subject/action/resource/decision/policy/audit ref).

No backend or database implementation is authorized by this scaffold.
