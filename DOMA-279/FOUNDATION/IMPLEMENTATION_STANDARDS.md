# Implementation Standards

- Evidence-based discovery before edits; small vertical slices, no broad rewrites.
- Preserve existing features, data and visual identity.
- Separate UI, domain logic, providers and persistence.
- Validate untrusted input; escape output; never inject unsanitized HTML.
- Explicit timeouts, bounded retries, cancellation and user-visible failures.
- Never silently replace a real provider with a mock.
- Tests for each change; Arabic RTL/English LTR, accessibility and mobile layouts.
- Document performance/file-size limits, costs and paid dependencies.
- No paid or recurring dependency without owner approval.
