# Changelog

All notable changes to `n8n-nodes-opportify` are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [0.1.1] - 2026-11-28

### Changed

- Releases are published from GitHub Actions with npm trusted publishing (OIDC) and provenance; no long-lived npm token is used.

### Fixed

- Package metadata: `publishConfig.access` is set to `public` and `repository.url` uses the `git+https://` form.

## [0.1.0] - 2026-11-28

### Added

- Opportify API credential (API key in the `x-opportify-token` header) with a credential test that does not consume credits.
- Email Insights: Analyze, Batch Analyze, Get Batch.
- IP Insights: Analyze, Batch Analyze, Get Batch.
- Fraud Protection: Analyze Submission.
- Node can be used as a tool by n8n AI Agent nodes.
