# n8n-nodes-opportify

> n8n community node for the [Opportify](https://opportify.ai) API: validate emails, analyze IP addresses, run batch analysis and score form submissions for fraud risk inside your n8n workflows.

[Opportify](https://opportify.ai) is a risk intelligence and fraud prevention platform. This node lets you add Opportify's risk signals to any n8n workflow: clean leads before they reach your CRM, flag risky sign-ups, or enrich contacts with deliverability and IP data.

[n8n](https://n8n.io/) is a fair-code licensed workflow automation platform.

- [Installation](#installation)
- [Operations](#operations)
- [Credentials](#credentials)
- [Compatibility](#compatibility)
- [Usage](#usage)
- [Example workflows](#example-workflows)
- [Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-opportify`.

## Operations

| Resource | Operation | What it does | API endpoint |
|---|---|---|---|
| Email Insight | Analyze | Validates one email address: format, provider, type (free, disposable, private), reachability, deliverability, catch-all, and an Explainable Risk Report (score 200 to 1000, risk level, reason codes) | `POST /insights/v1/email/analyze` |
| Email Insight | Batch Analyze | Submits a list of email addresses for asynchronous analysis and returns a job ID | `POST /insights/v1/email/batch` |
| Email Insight | Get Batch | Returns the status, progress and download links of an email batch job | `GET /insights/v1/email/batch/{jobId}` |
| IP Insight | Analyze | Analyzes one IP address: connection type (VPN, proxy, Tor, cloud provider and more), geolocation, WHOIS, blocklist status and a risk report | `POST /insights/v1/ip/analyze` |
| IP Insight | Batch Analyze | Submits a list of IP addresses for asynchronous analysis and returns a job ID | `POST /insights/v1/ip/batch` |
| IP Insight | Get Batch | Returns the status, progress and download links of an IP batch job | `GET /insights/v1/ip/batch/{jobId}` |
| Fraud Protection | Analyze Submission | Scores a sign-up, lead or contact form submission across email, IP, content, velocity and geographic signals | `POST /intel/v1/fraud/analyze` |

All scores are **advisory risk signals**. Your workflow decides what to do with them, for example route high-risk leads for review or tag them in your CRM.

**Fraud Protection note:** each Analyze Submission call is recorded in your Opportify account, counts toward velocity checks, and can trigger the webhooks and notifications you configured in Opportify.

The node is marked as usable by n8n AI Agent nodes, so an agent can call these operations as tools.

## Credentials

1. Sign in to [Opportify](https://app.opportify.ai), or [start a free trial](https://app.opportify.ai/register).
2. Open **API Keys** ([app.opportify.ai/api-keys/list](https://app.opportify.ai/api-keys/list)) and create or copy a **private** API key. Use a private key: n8n calls the API from a server, not from a browser.
3. In n8n, create an **Opportify API** credential and paste the key.

n8n tests the credential against `POST /insights/v1/email/auth`, which does not consume credits.

If your account restricts API access by IP address (IP ACLs), add the outbound IP address of your n8n instance to the allowed list.

Each analysis consumes credits from your Opportify quota. See [opportify.ai/pricing](https://www.opportify.ai/pricing).

## Compatibility

- Built with `@n8n/node-cli` 0.58.
- Requires a recent n8n 1.x or 2.x release with community nodes enabled. Not yet tested on older versions.

## Usage

- **Batch input:** the Emails and IP Addresses fields accept values separated by commas or new lines, or an array mapped from a previous node with an expression such as `{{ $json.emails }}`.
- **Batch results:** Batch Analyze returns a `jobId`. Use a **Wait** node, then **Get Batch** with that job ID, until `status` is `COMPLETED`. The response includes download URLs for CSV and JSON results.
- **Fraud Protection:** provide at least an email or a user IP. Add name, message, company, phone and address fields under **Additional Fields** for stronger content and consistency signals. Choose the **Submission Type** that matches your form.
- **Risk levels:** `lowest` (up to 300), `low` (up to 400), `medium` (up to 600), `high` (up to 800), `highest` (above 800).

## Example workflows

1. **Clean new leads before they reach your CRM:** Form trigger (Typeform, Tally, Webflow webhook) → Opportify **Fraud Protection: Analyze Submission** → **If** `level` is `high` or `highest` → send to a review channel; otherwise create the CRM contact.
2. **Validate emails on sign-up:** Webhook → Opportify **Email Insight: Analyze** → **If** `isDeliverable` is `false` or `emailType` is `disposable` → tag the user for review.
3. **Weekly list hygiene:** Schedule trigger → read contacts from a spreadsheet → Opportify **Email Insight: Batch Analyze** → **Wait** → **Get Batch** → download the results.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Opportify documentation](https://www.opportify.ai/docs)
- [Opportify API reference](https://www.opportify.ai/docs/api-reference/analyze-email)

## License

[MIT](LICENSE)
