# DOMA Version Integrity

## Source of truth
The Git commit SHA is the immutable source revision. The SHA-256 manifest records every Git-tracked file at that revision. CI generates the manifest and retains it as a downloadable workflow artifact; it is not hand-edited or committed back into the source tree.

## Commands
Run from any DOMA checkout with Node.js 22:

    node tools/doma-integrity.mjs --write /tmp/DOMA_SHA256_MANIFEST.json
    node tools/doma-integrity.mjs --compare /path/to/DOMA_SHA256_MANIFEST.json
    node tools/doma-integrity.mjs --verify-live https://mostafawahdan-tr.github.io/DOMA/

The compare command checks exact commit SHA, runtime build label, and SHA-256 for every tracked file. A dirty or untracked working tree is intentionally not silently included; run git status --short alongside it.

The live verification compares deployed Preview index.html, sw.js, and manifest.json byte-for-byte against the checkout.

## CI behavior
- Pull requests and pushes run tests and generate a commit-specific SHA-256 manifest artifact.
- A push to main additionally waits for Pages propagation and verifies the live Preview against that exact commit.
- A failed live comparison fails the workflow; it does not auto-deploy or modify Pages settings.
- Production index.html, Supabase, billing, secrets, and paid services are not modified.

## Limits
The script proves two checkouts match a committed revision. It cannot inspect a laptop or Juno workspace until that environment runs the same command and shares its manifest. Never report MATCH without running comparison in both environments.
