# DOMA — Gemini Cloud Collaboration Setup

Status: setup branch prepared; activation requires owner-provided Google API key and merging the workflow PR into main.

## What this enables

The official Google action `google-github-actions/run-gemini-cli@v0` runs Gemini CLI on a GitHub-hosted runner. Authorized maintainers can mention `@gemini-cli` in a DOMA Issue or Pull Request. Gemini first posts a plan; a maintainer must explicitly approve that exact plan before the execution workflow receives write permissions.

## Owner setup required

1. Use an existing Google account; a new Google account is not required.
2. Open Google AI Studio: https://aistudio.google.com/app/apikey
3. Sign in and create a Gemini API key. Do not paste it into chat, an Issue, a PR, or a source file.
4. Open DOMA repository Actions secrets: https://github.com/mostafawahdan-TR/DOMA/settings/secrets/actions
5. Add a repository secret named exactly `GEMINI_API_KEY` and paste the key into the secret value.
6. Review the setup PR. Merge it into `main` only after approving the workflow and permissions. GitHub Actions workflows triggered by Issue comments must be present on the default branch to become active.
7. Confirm GitHub Actions is enabled for the repository. The workflows request only the permissions declared in each job. If GitHub repository policy blocks write permissions, review Settings > Actions > General > Workflow permissions.

## How to use after activation

1. Open a DOMA Issue or Pull Request.
2. Comment: `@gemini-cli Prepare a plan for VIDEO-001: [specific task]`
3. Review Gemini's plan and exact file paths.
4. Approve only that plan by replying: `@gemini-cli /approve [exact plan comment URL or ID]`
5. Gemini may then update only the existing `work/video-gemini` branch and open a PR for review. It must not merge or deploy.

## Safety boundaries

- The workflow is restricted to comments from repository OWNER, MEMBER, or COLLABORATOR accounts.
- Planning is read-only.
- Execution is a separate approval-gated workflow.
- Execution is constrained by the Gemini prompt to `work/video-gemini` and VIDEO-001.
- No direct merge or deployment is permitted.
- The API key is stored only as a GitHub Actions secret.
- No Google account, GitHub account, API key, or paid service is created by this setup branch. The repository owner must sign in and create the API key.

## Important

This branch does not activate the integration by itself. The PR must be reviewed and merged into the repository's default branch, and the owner must add `GEMINI_API_KEY`. No changes are made to the deployed DOMA site by these workflow files.
