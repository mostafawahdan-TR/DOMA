# API and Event Contract Standards

- Use explicit, versioned schemas for requests, responses and events.
- Validate at trust boundaries; reject unknown dangerous fields where appropriate.
- Define authentication and authorization separately from input validation.
- Use stable machine-readable error codes; do not expose secrets or stack traces to end users.
- Document idempotency for retryable mutations and define duplicate-request behavior.
- Set request size, file size, pagination and execution limits.
- Define cancellation, deadlines and timeout ownership.
- Events include event ID, schema version, timestamp, actor/service, correlation ID and data classification where appropriate.
- Never place credentials or unnecessary personal content in events/logs.
- Contract tests must cover valid, invalid, boundary, compatibility and failure cases.
- Actual endpoint names, schemas and transport are pending inspection; this standard does not assert an API already exists.
