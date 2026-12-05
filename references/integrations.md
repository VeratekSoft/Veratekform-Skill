# Notifications & Integrations Guide (VeratekForm v1.0)

Clean submissions (`is_spam === false`) that pass monthly quota limits trigger all active integrations configured in the VeratekForm Dashboard for that form. Submissions classified as spam **never** trigger emails, webhooks, or Discord alerts.

---

## Active Channels in VeratekForm v1.0

### 1. Email Notifications
- Delivered via Resend transactional infrastructure to the form's configured recipient (`target_email`).
- Includes all submitted field key-value pairs (plus formatted attachment metadata) and request metadata (`device`, `browser`, `country`, `created_at`).
- Automatically suppressed when `is_spam === true` or monthly quota is blocked.
- **Auto-responders**: Available on **Pro** and **Enterprise** plans.
- **Custom SMTP (White-label)**: Available on **Enterprise / Agency** plans.

### 2. Real-Time Webhooks (`webhook`)
VeratekForm sends an HTTP `POST` (`Content-Type: application/json`) to your configured Webhook Endpoint URL whenever a clean submission arrives:

```json
{
  "event": "form.submission.created",
  "id": "b6d9d1f4-8e20-48a2-9d72-4f9e2f1e10a1",
  "form_id": "2c8d45f1-214e-4d58-a5a2-4a83b419b0e0",
  "form_name": "Contact Form",
  "data": {
    "name": "Alex Morgan",
    "email": "alex@company.com",
    "message": "Requesting product details"
  },
  "attachments": [],
  "meta": {
    "submitted_at": "2026-11-15T14:22:01.123Z",
    "ip": "203.0.113.42",
    "country": "DE",
    "user_agent": "Mozilla/5.0 ..."
  },
  "spam_analysis": {
    "is_spam": false
  },
  "created_at": "2026-11-15T14:22:01.123Z"
}
```

#### Receiving Webhook Best Practices
- Respond quickly with HTTP `200`-`299` (process heavy downstream work asynchronously).
- If using HMAC webhook secret verification in your backend helper, validate `sha256=<hex_digest>` on `X-VeratekForm-Signature` using raw request bytes and constant-time comparison (`crypto.timingSafeEqual`).
- Failed deliveries are logged independently in `notifications_log` without failing or losing the visitor's PostgreSQL submission record.

### 3. Discord Webhooks (`discord`)
- Requires a valid Discord channel webhook URL matching:
  `https://discord.com/api/webhooks/{webhook_id}/{token}` (`ptb.`, `canary.`, and `discordapp.com` supported).
- Dispatches formatted Rich Embed cards (`allowed_mentions: { parse: [] }` to prevent `@everyone` abuse) mapping common `name`, `email`, and `message` keys alongside remaining custom fields and a direct dashboard link.
- Automatically handles Discord HTTP `429` rate-limit backoff retries.

### 4. Google Sheets (`googlesheets`)
- Connects a Google Spreadsheet directly via a **Google Apps Script Web App URL** (`https://script.google.com/macros/s/.../exec`) configured in **Form Details -> Integrations**.
- Appends each clean submission as a structured row in your spreadsheet.

---

## v1.0 Integration Scope Boundaries (Important for AI Agents)

Do **not** instruct users to toggle native turnkey integrations that are not released in VeratekForm v1.0:
- **Not enabled in production v1.0**: WhatsApp API (internal Dev Mode only), native Slack, native Telegram Bot, Microsoft Teams, Zapier, Make, n8n, HubSpot, Airtable, WordPress Plugin, Webflow Companion App, Shopify App, Squarespace, or Framer native apps.
- If a user wants to connect Make, n8n, Zapier, Slack, or a custom CRM today, advise them to create a Custom Webhook trigger in that external tool and paste its incoming HTTP URL into VeratekForm's **Real-Time Webhook** integration.
