# n8n-nodes-opportify

> n8n community node for the [Opportify](https://www.opportify.ai/?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem) API: validate emails, analyze IP addresses, run batch analysis and score form submissions for fraud risk inside your n8n workflows.

[Opportify](https://www.opportify.ai/?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem) is a risk intelligence and fraud prevention platform. This node lets you add Opportify's risk signals to any n8n workflow: clean leads before they reach your CRM, flag risky sign-ups, or enrich contacts with deliverability and IP data.

[n8n](https://n8n.io/) is a fair-code licensed workflow automation platform.

- [Opportify products](#opportify-products)
- [Installation](#installation)
- [Operations](#operations)
- [Credentials](#credentials)
- [Compatibility](#compatibility)
- [Usage](#usage)
- [Example workflows](#example-workflows)
- [Resources](#resources)

## Opportify products

This node gives you access to three Opportify products with one API key.

**Fraud Protection** gives one advisory risk score per submission, using email, IP, content, velocity and geographic signals together. Add the optional Opportify JS script (**Full Signal**) and behavioral signals join the same score. **Email Insights** and **IP Insights** are also available on their own when you only need one signal.

| Product | Node operations |
|---|---|
| [Fraud Protection](https://www.opportify.ai/products/fraud-protection?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem) | **Fraud Protection: Analyze Submission**. For Full Signal, also map the script's values as described in [Browser token](#browser-token). |
| [Email Insights](https://www.opportify.ai/products/email-insights?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem) | **Email Insight: Analyze**, **Batch Analyze** and **Get Batch** |
| [IP Insights](https://www.opportify.ai/products/ip-insights?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem) | **IP Insight: Analyze**, **Batch Analyze** and **Get Batch** |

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

Each analysis consumes credits from your Opportify quota. See [opportify.ai/pricing](https://www.opportify.ai/pricing?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem).

## Compatibility

- Built with `@n8n/node-cli` 0.58.
- Requires a recent n8n 1.x or 2.x release with community nodes enabled. Not yet tested on older versions.

## Usage

- **Batch input:** the Emails and IP Addresses fields accept values separated by commas or new lines, or an array mapped from a previous node with an expression such as `{{ $json.emails }}`.
- **Batch results:** Batch Analyze returns a `jobId`. Use a **Wait** node, then **Get Batch** with that job ID, until `status` is `COMPLETED`. The response includes download URLs for CSV and JSON results.
- **Fraud Protection:** provide at least an email or a user IP. Add name, message, company, phone and address fields under **Additional Fields** for stronger content and consistency signals. Choose the **Submission Type** that matches your form.
- **Request Context:** add the visitor's request headers to **Form Data (JSON)** under the reserved keys `user_agent`, `accept_language`, `referer`, `sec_ch_ua`, `sec_ch_ua_platform` and `sec_ch_ua_mobile`, and put the visitor's IP in **User IP**. See [Request Context](#request-context).
- **Browser token:** if your form runs the [Opportify script](https://www.opportify.ai/docs/fraud-protection/js-script/overview), map **Opportify Token**, **Form UUID** and **Origin Hostname**. See [Browser token](#browser-token).
- **Risk levels:** `lowest` (up to 300), `low` (up to 400), `medium` (up to 600), `high` (up to 800), `highest` (above 800).

### Request Context

Request Context gives Fraud Protection the device context of a submission that did not go through the Opportify script. The node does not read HTTP headers itself: map them into **Form Data (JSON)** from the step that received the visitor's request.

| Form Data key | Visitor request header | Notes |
|---|---|---|
| `user_agent` | `User-Agent` | |
| `accept_language` | `Accept-Language` | |
| `referer` | `Referer` | Scheme, host and path only: remove the query string and fragment |
| `sec_ch_ua` | `Sec-CH-UA` | Only when present |
| `sec_ch_ua_platform` | `Sec-CH-UA-Platform` | Only when present |
| `sec_ch_ua_mobile` | `Sec-CH-UA-Mobile` | Only when present |

Rules:

- Use the **visitor's** headers. If the visitor's browser posts the form straight to an n8n **Webhook** node, the headers are in `{{ $json.headers }}`. If a form tool forwards the submission to n8n, the webhook headers belong to that tool, not to the visitor: use the values the tool passes along, or leave the keys out.
- Leave out keys whose value is empty. Values are limited to 512 characters, and Form Data takes at most 20 keys in total.
- Put the visitor's IP in **User IP**, not in Form Data.

Example **Form Data (JSON)** expression for a Webhook node that receives the visitor's request:

```
{{ JSON.stringify(Object.fromEntries(Object.entries({
  user_agent: $json.headers['user-agent'],
  accept_language: $json.headers['accept-language'],
  referer: ($json.headers['referer'] || '').split(/[?#]/)[0],
  sec_ch_ua: $json.headers['sec-ch-ua'],
  sec_ch_ua_platform: $json.headers['sec-ch-ua-platform'],
  sec_ch_ua_mobile: $json.headers['sec-ch-ua-mobile'],
}).filter(([, v]) => v).map(([k, v]) => [k, String(v).slice(0, 512)]))) }}
```

Missing keys never count against a visitor. See [Send Request Context from your backend](https://www.opportify.ai/docs/fraud-protection/api-request-context).

### Browser token

When your form page loads the [Opportify script](https://www.opportify.ai/docs/fraud-protection/js-script/overview), the script adds two hidden inputs to the form: `opportifyToken` and `opportifyFormUUID`. Pass them to the node under **Additional Fields**:

| Node field | Value |
|---|---|
| **Opportify Token** | The submitted `opportifyToken` value. This is not your API key. |
| **Form UUID** | The submitted `opportifyFormUUID` value |
| **Origin Hostname** | Hostname of the page that served the form, with no protocol, port or path, for example `www.example.com` |

The token, form UUID and origin hostname work together. The node sends the token and the form UUID only when all three have a value, and leaves them out otherwise. A missing token does not stop the analysis: it runs without the browser session signals.

## Example workflows

Ready-to-import workflows are in [`examples/`](examples/): check new sign-ups for fraud and route them by risk score (Fraud Protection), clean a lead list (Email Insights) and flag VPN, proxy and Tor connections (IP Insights). Each one includes notes with the setup steps.

Other common patterns:

1. **Clean new leads before they reach your CRM:** Form trigger (Typeform, Tally, Webflow webhook) → Opportify **Fraud Protection: Analyze Submission** → **If** `level` is `high` or `highest` → send to a review channel; otherwise create the CRM contact.
2. **Validate emails on sign-up:** Webhook → Opportify **Email Insight: Analyze** → **If** `isDeliverable` is `no` or `emailType` is `disposable` → tag the user for review.
3. **Weekly list hygiene:** Schedule trigger → read contacts from a spreadsheet → Opportify **Email Insight: Batch Analyze** → **Wait** → **Get Batch** → download the results.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Opportify documentation](https://www.opportify.ai/docs)
- [Opportify API reference](https://www.opportify.ai/docs/api-reference/analyze-email)

## License

[MIT](LICENSE)
