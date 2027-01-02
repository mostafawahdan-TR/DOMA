# DOMA — Gemini Cloud Collaboration Setup

Status: security-hardened planning-only setup on the collaboration branch. No Gemini workflow in this change can write repository files.

## Current architecture

- Commands are accepted only on DOMA Issue #2 (VIDEO-001), from repository OWNER, MEMBER, or COLLABORATOR accounts.
- Gemini runs with read-only repository permissions and may post analysis/plans to the issue.
- The dispatcher rejects `@gemini-cli /approve`; approval cannot start code execution.
- The execution workflow that previously passed repository-wide `contents: write` to Gemini has been removed.
- Third-party Actions are pinned to immutable commit SHAs.
- Only `GEMINI_API_KEY` is passed to the planning workflow; no wholesale secret inheritance is used.

## Why execution is disabled

A prompt that tells an agent to use only `work/video-gemini` is not a security boundary when its GitHub token can write to any branch. A real boundary requires that Gemini never receives a write-capable token or write-capable GitHub MCP tool.

The next implementation stage, if approved after review, is a separate trusted apply job:
1. Gemini submits a strictly structured patch comment; it has no repository write permission.
2. A separate workflow validates the exact owner-approved plan, patch format, file count/size, and every path.
3. The trusted job writes only to the literal branch `work/video-gemini` using GitHub's API; branch is not model-controlled.
4. The job opens a draft PR for human review. It never merges or deploys.

Until that independent apply path is implemented and tested, no execution switch or approval command will enable code writes.

## Owner setup required

Planning activation still requires the owner to review and merge the setup PR into the default branch and configure the Google API key as a GitHub Actions secret named `GEMINI_API_KEY`. Never paste the key into chat, an Issue, a PR, or source code. Do not create a key or enable paid services without checking the current provider terms and obtaining owner approval.

Repository secret settings: https://github.com/mostafawahdan-TR/DOMA/settings/secrets/actions
Issue #2: https://github.com/mostafawahdan-tr/DOMA/issues/2

## Safety boundaries

- No changes to `main`, production, databases, payments, or deployments are performed by this setup branch.
- Planning workflow permissions: `contents: read`, `issues: write`.
- No Gemini write tool or repository write token is configured.
- No execution workflow is present.
- PR #1 remains a draft and must not be merged without explicit owner approval.
