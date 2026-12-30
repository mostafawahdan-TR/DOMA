# Provider Adapter Standard

## Separation
Capability logic depends on an internal provider interface, not a vendor SDK directly. Adapters translate vendor-specific requests/responses and errors. Existing routing/orchestration remains the authority.

## Required adapter record
Provider identity/version; service/model; endpoint and region; data sent; retention/training terms; authentication method; cost/rate limits; timeout; retry policy; cancellation; streaming behavior; supported modalities; error mapping; health checks; fallback eligibility; observability; test fixtures; operational owner.

## Runtime modes
- REAL: a genuine provider call, evidenced by a controlled test and sanitized request/response metadata.
- MOCK: deterministic fixture or fake; never label as a real integration.
- LOCAL: processing remains on-device/local runtime; state exact limitations.

## Resilience
Use bounded timeouts, bounded retries with jitter where appropriate, cancellation, circuit breaking where justified, and explicit fallback policy. Do not retry non-idempotent actions blindly. Never silently switch provider or send user data to another provider without a documented policy and required consent.

No new paid provider, API key, secret, or spend without owner approval.
