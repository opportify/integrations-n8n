# Example workflows

Three ready-to-import workflows for the Opportify node. Each one has an overview note with setup steps and section notes that explain each step.

| Workflow | Product | What it does |
|---|---|---|
| [`fraud-protection-signup-routing.json`](fraud-protection-signup-routing.json) | Fraud Protection | A sign-up form posts to a Webhook. Fraud Protection checks the sign-up for fraud and gives it one risk score from email, IP, content, velocity and geographic signals. A Switch sends low risk to HubSpot, medium risk to an n8n Data table for review, and high risk to a Slack alert. |
| [`email-insights-clean-lead-list.json`](email-insights-clean-lead-list.json) | Email Insights | Every morning, reads new leads from an n8n Data table, checks each email (deliverability, disposable and role addresses, typo suggestions, risk score) and marks each lead clean or for review. |
| [`ip-insights-flag-vpn-proxy-tor.json`](ip-insights-flag-vpn-proxy-tor.json) | IP Insights | Checks the customer's IP on each new order or sign-up and posts a Slack note when it comes from a VPN, an open proxy or Tor. |

Fraud Protection and the standalone Email Insights and IP Insights examples are separate approaches: Fraud Protection already includes the email and IP analysis in its one risk score. Use Email Insights or IP Insights on their own when you only need one signal, for example to clean a lead list.

All scores are advisory risk signals: your workflow decides what happens next.

## Import

1. Install the Opportify node: in n8n, open the nodes panel, search for **Opportify** and click **Install node** (package `n8n-nodes-opportify`). See [Installation](../README.md#installation).
2. In n8n, open a new workflow, choose **Import from File** (or paste the JSON onto the canvas), and pick one of the files.
3. Add your **Opportify API** credential to the Opportify node. See [Credentials](../README.md#credentials). New accounts start with a 14-day free trial, no credit card required.
4. Follow the steps in the workflow's overview note: connect the other apps, create the Data tables it names, and select them in the Data table nodes.

The files contain no credentials and no account-specific IDs. They were tested on n8n 3.4.2 with `n8n-nodes-opportify` 0.1.1.

## Learn more

- [Opportify for n8n](https://www.opportify.ai/integrations/n8n?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem)
- [Fraud Protection](https://www.opportify.ai/products/fraud-protection?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem), [Email Insights](https://www.opportify.ai/products/email-insights?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem) and [IP Insights](https://www.opportify.ai/products/ip-insights?utm_source=integrations-n8n&utm_medium=readme&utm_campaign=developer-ecosystem)
- [Opportify documentation](https://www.opportify.ai/docs)
- Questions: support@opportify.ai
