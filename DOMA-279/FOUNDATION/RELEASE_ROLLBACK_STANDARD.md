# Release, Rollback and Recovery Standard

This document defines a future release process; it does not authorize a release.

Before release: exact scope and owner approval; reviewed diff; tests; security review; migration/compatibility analysis; backup/recovery plan; monitoring; support notes; version and artifact identity.

Release stages: isolated development → Preview/staging → owner acceptance → separately authorized production release → post-release verification.

Rollback plan must identify reversible code/config changes, data compatibility, feature flags if present, recovery owner and stop conditions. Never assume a database rollback is safe. Preserve artifacts and evidence. Production deployment, main changes and merge require explicit owner authorization.
