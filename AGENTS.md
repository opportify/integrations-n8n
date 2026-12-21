# Agent Instructions — `n8n-nodes-opportify`

> Single source of truth for every AI-assisted contribution in this repository. Tool-specific files (`.github/copilot-instructions.md`, `.cursor/rules/`, `.kiro/steering/`) are pointers only. Read this file in full before writing or suggesting any code.

## Mandatory Startup Procedure

1. Read this file in full.
2. Read `README.md` for setup, usage and verification.
3. Only then begin work.

**This is a public repository.** Everything committed here, including commit messages, PR titles, PR descriptions, review comments and branch names, is public. Never mention internal or private repositories, internal documents, decision records, customers, partners, people, infrastructure, or business strategy. Link only to public resources (opportify.ai, the public API docs, n8n docs, public Opportify repositories).

## 1. Project Overview

`n8n-nodes-opportify` is the **official, publicly published n8n community node** for the [Opportify API](https://opportify.ai). It is distributed on npm under the MIT licence and installed by third-party n8n users. Every line that ships is part of Opportify's public developer ecosystem.

**Tech stack:** TypeScript · n8n declarative node style · `@n8n/node-cli` (build, lint, dev, release)

**Key directories:**

```
credentials/   n8n credential definitions (API key)
nodes/         Node definitions, grouped by resource
icons/         SVG icons used by nodes and credentials
dist/          Build output (never commit)
.github/       Workflows, PR template, pointer instructions
```

## 2. Core Priorities (in order)

### 2.1 n8n verification rules (non-negotiable)

This package is submitted to n8n's verified community nodes program. Breaking any of these rules blocks verification:

- **No runtime dependencies.** `dependencies` in `package.json` stays empty. Use n8n's built-in request helpers, never the Opportify Node SDK or any HTTP library.
- **MIT licence**, package name prefixed `n8n-nodes-`, keyword `n8n-community-node-package`.
- **No environment variables or filesystem access** in node code. All input arrives through node parameters and credentials.
- **English only** in node UI, README and docs.
- **Publish only through GitHub Actions with npm provenance** (`.github/workflows/publish.yml`). Never `npm publish` from a laptop.
- `npm run lint` and `npx @n8n/scan-community-package n8n-nodes-opportify` must pass.

### 2.2 Security

- Never hardcode API keys, tokens or credentials in source, tests, fixtures or docs.
- The Opportify API key travels only in the `x-opportify-token` header, set by the credential's `authenticate` block. Never put keys or personal data in query parameters.
- Do not log request bodies: they contain personal data (emails, IPs, names, messages).

### 2.3 Messaging and legal

- Use **"Fraud Protection"** for the fraud product in all user-facing text.
- Describe every score as an **advisory risk signal**. Never write that the node or Opportify blocks, allows or decides anything; the user's workflow makes the decision. This follows the [Opportify Terms and Conditions](https://www.opportify.ai/legal/terms-conditions).
- No guarantees: avoid "ensures", "always", "100%" about outcomes.
- Do not lead with "AI-powered" or "AI-driven" in descriptions. API field names such as `enableAI` stay as they are.

### 2.4 Reliability and maintainability

- Map API errors to clear messages; do not swallow errors.
- Each resource lives in `nodes/Opportify/resources/<resource>/index.ts`; shared fields live in `nodes/Opportify/shared/`.
- Avoid `any`; the TypeScript config is strict.

## 3. Git Workflow — Worktree, Branch, PR

> No exceptions for any contributor, human or AI.

- `main` is protected. Every change goes through a pull request that is reviewed and approved before merge.
- Work in a dedicated worktree:

```bash
git fetch origin main
git worktree add ../integrations-n8n.worktrees/<short-name> -b <type>/<short-description> origin/main
```

- Branch prefixes: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`. Lowercase, hyphen-separated, one concern per branch.
- Conventional commits **without scope**: `feat:`, `fix:`, `chore:`, `docs:`, `refactor:`.
- Commits must be signed (organization rule). AI-created commits carry a `Co-Authored-By` trailer for the agent in use.
- PRs target `main` only, use `.github/PULL_REQUEST_TEMPLATE.md` in full, and are squash-merged.

## 4. Build, Test and Verification

Always check `package.json` before running a command. Do not invent commands.

| Purpose | Command |
|---|---|
| Install | `npm ci` |
| Build | `npm run build` |
| Lint | `npm run lint` |
| Lint with fixes | `npm run lint:fix` |
| Local n8n with the node loaded | `npm run dev` |
| n8n package scan | `npx @n8n/scan-community-package n8n-nodes-opportify` (after the package is on npm) |

Before opening a PR: `npm run lint` and `npm run build` pass, and no secrets are staged:

```bash
git diff --cached | grep -iE "(api_key|secret|password|token)" && echo "STOP - check for secrets" || echo "OK"
```

## 5. Versioning and Releases

- Semantic Versioning: breaking change → major, new operation or field → minor, fix → patch.
- `CHANGELOG.md` follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). Every PR with a user-visible change adds its entry in the same PR, under `## [Unreleased]`, in the matching section: `### Added`, `### Changed`, `### Fixed`, `### Removed` or `### Security`. Where that isn't possible, open a separate `chore:` changelog PR alongside the work, before the next release. CI-only, test-only and internal changes need no entry.
- On rebase or when resolving `CHANGELOG.md` conflicts, keep every PR's entries.
- Release: a `chore/` release PR only renames `## [Unreleased]` to `## [X.Y.Z] - YYYY-MM-DD` and bumps `version` in `package.json` (and `package-lock.json`). Merge it, then publish the drafted GitHub Release whose tag matches the version (for example `v0.2.0`). Publishing the release triggers `.github/workflows/publish.yml`, which runs `npm run release` in GitHub Actions: lint, build and `npm publish` with provenance.
- Never run `npm run release` locally: outside GitHub Actions it runs release-it, which commits and pushes to `main` (blocked by the branch ruleset) and does not publish with provenance.
- The release drafter (`.github/workflows/main.yml`) drafts release notes from merged PR titles.
- The tag, the `CHANGELOG.md` heading and the `package.json` version must agree. Never publish a release whose notes are still under `## [Unreleased]` or missing. The publish workflow sets the package version from the tag, and warns when `CHANGELOG.md` has no heading for that version.
- The release drafter picks the next version from the labels of the merged PRs (`.github/release-drafter.yml`): `major` → major; `minor`, `feature` or `enhancement` → minor; anything else → patch. Check the draft's tag before publishing and relabel a PR if the bump is wrong.

### After publishing: how a new version reaches n8n

Publishing the GitHub Release is the last manual step. Everything after it is automatic:

1. `.github/workflows/publish.yml` publishes the version to npm with provenance.
2. `.github/workflows/scan.yml` runs n8n's community package scanner on the published version.
3. n8n detects the new npm version of the verified node by itself and emails the Creator Portal account ("We have detected a new node version"). No resubmission in the Creator Portal is needed.
4. n8n reviews the update, emails when it is approved, and emails again when it is live on n8n Cloud. For 0.2.0 and 0.2.1 this took about two days.

n8n asks that the published code is committed in this repository, so never publish code that is not on `main`. Follow the review in the [n8n Creator Portal](https://creators.n8n.io/nodes).

## 6. What NOT to Do

- Do not commit or push directly to `main`.
- Do not add runtime dependencies.
- Do not commit `dist/` or `node_modules/`.
- Do not bypass or ignore failing CI checks.
- Do not use `console.log` in node code.
- Do not use actions outside `opportify/*`, `actions/*` and `github/*`, and do not pass `secrets: inherit` to the shared `opportify/.github` workflows. The Allowed Actions workflow enforces the action policy.
