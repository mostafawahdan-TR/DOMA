# Data Lifecycle and Retention Standard

For each data class, document: purpose; source; collection point; sensitivity; lawful/contractual basis to be reviewed; access roles; storage location; encryption; retention period; deletion behavior; export behavior; backup handling; cross-device synchronization; provider disclosure; audit events.

Principles:
- Collect the minimum needed for the stated feature.
- Do not retain prompts, files, transcripts or telemetry indefinitely by default.
- Define deletion propagation and backup expiry honestly.
- Separate account identity, conversation content, operational telemetry and secrets.
- Redact sensitive content from logs and support evidence.
- Define conflict resolution and offline merge semantics before claiming sync.
- Do not change schemas, RLS, auth or migrations under this foundation without explicit owner approval.
- Document unknowns as unresolved; do not infer current Supabase behavior from old documentation.
