# DOMA — Gemini Cloud Collaboration Setup

Status: setup branch prepared; planning activation requires the owner-provided Google API key and merging the workflow PR into main. Code execution remains disabled by default.

## What this enables

The official Google action `google-github-actions/run-gemini-cli@v0` runs Gemini CLI on a GitHub-hosted runner. Authorized maintainers can mention `@gemini-cli` in a DOMA Issue or Pull Request. Gemini first posts a plan; a maintainer must explicitly approve that exact plan before the execution workflow receives write permissions.

## Owner setup required

1. Use an existing Google account; a new Google account is not required.
2. Open Google AI Studio: https://aistudio.google.com/app/apikey
3. Sign in and create a Gemini API key. Do not paste it into chat, an Issue, a PR, or a source file.
4. Open DOMA repository Actions secrets: https://github.com/mostafawahdan-TR/DOMA/settings/secrets/actions
5. Add a repository secret named exactly `GEMINI_API_KEY` and paste the key into the secret value.
6. Review the setup PR. Merge it into `main` only after approving the workflow and permissions. GitHub Actions workflows triggered by Issue comments must be present on the default branch to become active.
7. Confirm GitHub Actions is enabled for the repository. If GitHub repository policy blocks write permissions, review Settings > Actions > General > Workflow permissions.
8. Do not set `DOMA_GEMINI_EXECUTION_ENABLED` yet. Planning can be activated after review; code execution stays disabled until branch-level write enforcement is implemented and tested.

## How to use after activation

1. Open a DOMA Issue or Pull Request.
2. On Issue #2 only, comment: `@gemini-cli Prepare a plan for VIDEO-001: [specific task]`
3. Review Gemini's plan and exact file paths.
4. Approve only that plan by replying: `@gemini-cli /approve [exact plan comment URL or ID]`
5. Gemini may then update only the existing `work/video-gemini` branch and open a PR for review. It must not merge or deploy.

## Safety boundaries

- The dispatcher accepts commands only on Issue #2 (VIDEO-001), not pull requests or other issues.
- Only `GEMINI_API_KEY` is passed to reusable workflows; repository secrets are not inherited wholesale.
- Third-party Actions are pinned to immutable commit SHAs.
- Code execution is disabled by default and requires `DOMA_GEMINI_EXECUTION_ENABLED=true` after a separate security review.

- The workflow is restricted to comments from repository OWNER, MEMBER, or COLLABORATOR accounts.
- Planning is read-only.
- Execution is a separate approval-gated workflow.
- The execution workflow checks that the existing `work/video-gemini` branch exists and its prompt constrains work to VIDEO-001 and that branch. However, the GitHub MCP write token still has repository-level `contents: write`; this is not a hard branch-level permission boundary. Keep execution disabled until a write-path guard is implemented and tested.
- No direct merge or deployment is permitted.
- The API key is stored only as a GitHub Actions secret.
- No Google account, GitHub account, API key, or paid service is created by this setup branch. The repository owner must sign in and create the API key.

## Important

This branch does not activate the integration by itself. The PR must be reviewed and merged into the repository's default branch, and the owner must add `GEMINI_API_KEY`. No changes are made to the deployed DOMA site by these workflow files.
