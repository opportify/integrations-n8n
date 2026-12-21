# Changelog

All notable changes to `n8n-nodes-opportify` are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.2] - 2026-12-21

### Added

- Three ready-to-import example workflows in `examples/`: check new sign-ups for fraud and route them by risk score (Fraud Protection), clean a lead list (Email Insights), and flag VPN, proxy and Tor connections (IP Insights). The README links to them.

### Fixed

- README: the email example compares `isDeliverable` to `no` (the API returns `yes`, `no` or `unknown`), not `false`.

## [0.2.1] - 2026-12-02

### Changed

- Package metadata: the npm description keywords include security and fraud prevention terms, the homepage links to opportify.ai, and the author contact is support@opportify.ai.
- The README lists the Opportify products and which operations use each one, and the security policy explains how to report a vulnerability privately.

## [0.2.0] - 2026-12-02

### Added

- Fraud Protection: **Opportify Token** and **Form UUID** fields under Additional Fields, for the hidden inputs the Opportify script adds to a form. The token and form UUID are sent only when they and **Origin Hostname** all have a value.

### Changed

- Fraud Protection: the **Form Data (JSON)** description lists the reserved Request Context keys (`user_agent`, `accept_language`, `referer`, `sec_ch_ua`, `sec_ch_ua_platform`, `sec_ch_ua_mobile`) and links to the Request Context guide.
- Fraud Protection: an empty **Origin Hostname** is no longer sent, and surrounding whitespace is trimmed.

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
