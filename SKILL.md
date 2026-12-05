---
name: veratekform
description: >
  Official AI engineering skill for integrating VeratekForm (v1.0), a GDPR-compliant
  serverless form backend hosted in Frankfurt, Germany. Use this whenever a user asks
  to build, connect, refactor, validate, debug, or secure web forms (contact, quote,
  booking, waitlist, file upload, newsletter, or lead forms) using VeratekForm or
  without building a custom backend in HTML5, JavaScript, React, Next.js, Astro, or Angular.
---

# VeratekForm AI Integration Skill (v1.0)

Build, connect, validate, and debug production web forms backed by **VeratekForm v1.0** without writing custom backend APIs, PHP scripts, or SMTP servers.

- **Company**: VeratekSoft UG (haftungsbeschrankt), Viersen, Germany
- **Infrastructure**: Encrypted PostgreSQL & serverless ingestion hosted in Frankfurt am Main, Germany (GDPR / DSGVO compliant, Art. 28 DPA/AVV available, zero tracking cookies on form endpoints)
- **Canonical Endpoint**: `POST https://veratekform.com/f/{form_id}`
- **Dashboard**: `https://app.veratekform.com` | **Website & Docs**: `https://veratekform.com`

---

## Core Architecture at a Glance

VeratekForm treats any standard HTTP `POST` request to `https://veratekform.com/f/{form_id}` as a form submission and runs a server-side pipeline:

1. **Method & Endpoint Resolution**: Accepts `POST` (and `OPTIONS` preflight) using either a form endpoint slug or UUID (`{form_id}`). Rejects non-`POST` methods with HTTP `405`.
2. **Origin / Domain Whitelist (CORS)**: When Allowed Domains are configured on the form, evaluates `Origin` (falling back to `Referer`). Unlisted or missing origins return HTTP `403` (`domain_not_allowed`). Empty allowlist accepts any origin (`Access-Control-Allow-Origin: *`).
3. **Payload Normalization**: Parses `application/x-www-form-urlencoded`, `multipart/form-data`, or `application/json` (both flat objects `{ name, email, message }` and wrapped `{ data: { ... } }`). Every submitted input must carry a `name` attribute.
4. **Pre-Quota Email Policy Check**: Validates `require_work_email` (disposable/temporary domains blocked while major personal providers like Gmail/Outlook remain permitted unless explicitly listed) and custom `blocked_emails` before quota consumption, returning HTTP `422` without deducting monthly quota or firing alerts.
5. **Account Quota & File Storage Entitlement**: Checks monthly submission limits (with plan grace margin) returning HTTP `429` (`monthly_limit_reached`) when exhausted, and enforces plan storage (`0 B` on Starter Free -> HTTP `403` `plan_upgrade_required`; `1 GB` on Pro; `100 GB` on Enterprise) before accepting uploads.
6. **9-Layer Deterministic Spam Shield**: Evaluates invisible honeypot fields (`_gotcha`, `_honeypot`, `honeypot`), hidden Unicode characters, link density, character repetition floods, long tokens, automated `User-Agent` strings, disposable domains, and IP burst rate. Spam submissions are quarantined silently (or rejected HTTP `422` in `strict` mode when score >= 85) and **never** trigger emails or webhooks.
7. **Persistence & Real-Time Dispatch**: Stores submissions in PostgreSQL and dispatches configured v1.0 channels (`email`, `webhook`, `discord`, `google_sheets`).
8. **Response Mode**: Returns HTTP `200` JSON when `Accept: application/json` or `Content-Type: application/json` is set; otherwise performs HTTP `302` redirect to `_redirect`/`_next` (or renders a VeratekForm confirmation page).

---

## Agent Operating Workflow

Follow this 9-step procedure whenever integrating or modifying a VeratekForm form:

### Step 1: Inspect the Target Project First
Before editing files, inspect:
- Framework and router (`package.json`, `astro.config.*`, `next.config.*`, `angular.json`, or plain static `.html`).
- Existing CSS/component conventions (Tailwind, CSS modules, global stylesheet, design tokens).
- Existing form components or placeholder `<form>` tags, plus env files (`.env`, `.env.local`, `.env.example`).

### Step 2: Confirm Endpoint Configuration
- Ask for the user's VeratekForm endpoint ID / URL if missing, OR wire a clearly labeled placeholder `https://veratekform.com/f/YOUR_FORM_ID` (or `NEXT_PUBLIC_VERATEKFORM_ID` / framework env variable).
- **Never** ask for, invent, or embed private API tokens, Supabase keys, database credentials, or SMTP secrets in frontend code. Public `https://veratekform.com/f/{form_id}` URLs are safe for client-side use.

### Step 3: Select the Submission Strategy
- **Zero-JS Static HTML / Simple Redirect Flow** (static HTML5, pure `.astro` templates): Use `<form action="https://veratekform.com/f/YOUR_FORM_ID" method="POST">` with optional `<input type="hidden" name="_redirect" value="https://..." />`.
- **Single-Page / Inline Feedback Flow** (React, Next.js Client Components, Angular, interactive Astro islands, Vanilla JS enhancements): Intercept `submit`, construct `new FormData(form)` (or JSON payload when no files are attached), send `Accept: application/json`, manage `idle | submitting | success | error` states, disable the submit button while pending, and reset inputs only after HTTP `2xx` + `success === true`.
- **Next.js App Router Note**: Prefer `"use client"` components calling `https://veratekform.com/f/{form_id}` directly from the browser. Server Actions do not send a browser `Origin` header automatically, which triggers `403 domain_not_allowed` if Allowed Domains (CORS) are enabled on the form. See [references/nextjs.md](references/nextjs.md).

### Step 4: Structure Semantic, Validated Fields
- Give every visible input a clear `name` attribute (use lowercase snake_case or clean camelCase matching the desired Inbox/Webhook JSON keys; include `name="email"` when submitter Reply-To is wanted).
- Pair every input with a `<label for="...">` and native HTML5 validation (`required`, `type="email"`, `minlength`, `maxlength`, `pattern`, appropriate `autocomplete` attributes).
- Never drop `name` attributes on controlled React/Angular inputs if reading via `new FormData(form)`.

### Step 5: Add Honeypot Spam Protection (Zero CAPTCHA)
Include an invisible honeypot field inside every generated `<form>`:
```html
<input
  type="text"
  name="_gotcha"
  style="display:none"
  tabindex="-1"
  autocomplete="off"
  aria-hidden="true"
/>
```
- Never mark `_gotcha` as `required`.
- Do not add third-party visual CAPTCHAs alongside VeratekForm unless the user explicitly demands one.

### Step 6: Configure File Uploads Only When Supported & Needed
If the user requests file attachments (`<input type="file">`):
1. Confirm the target account uses **Pro (1 GB)** or **Enterprise (100 GB)** because **Starter (Free)** has `0 B` storage and rejects files with HTTP `403` (`plan_upgrade_required`).
2. Add `enctype="multipart/form-data"` on HTML `<form method="POST">` (or pass `FormData` directly to `fetch()` **without** setting a `Content-Type` header manually).
3. Respect VeratekForm bounds: `1-20` files per submission, max `25 MB` per file, only allowed formats (`image`, `svg`, `pdf`, `document`, `archive`), never executables or `.html`/`.js`. See [references/file-uploads.md](references/file-uploads.md).

### Step 7: Implement Explicit Error Handling
For Fetch / `HttpClient` integrations, handle non-`2xx` HTTP statuses cleanly and show human-readable messages instead of silent failures:
- `403` (`domain_not_allowed`): Inform user to verify Allowed Domains in VeratekForm Settings (including exact `localhost:PORT` or `www.` apex variants).
- `403` (`plan_upgrade_required`): Prompt upgrading from Starter Free to Pro/Enterprise for file uploads.
- `413` / `415`: File size, storage quota, or disallowed file type rejection.
- `422`: Work email policy (`work_email_required`), blocked email (`email_blocked`), or strict spam rejection (`spam_detected`).
- `429`: Monthly plan quota exhausted (`monthly_limit_reached`).

### Step 8: Modify Existing Websites Without Breaking Design or Logic
When adding or wiring VeratekForm inside an existing project:
- **Preserve existing styling and layout**: Match existing CSS classes, Tailwind utilities, spacing, typography, dark/light theme tokens, and grid containers. Never inject unrequested global CSS resets or override unrelated components.
- **Keep existing UI interactions intact**: Preserve existing client validation libraries or analytics hooks if present; attach VeratekForm submission cleanly inside the existing handler or native `action`.
- **Minimize diff footprint**: Touch only the target form component/template and optional `.env.example` / helper module. Never leave dead `mailto:` handlers, broken PHP `/contact.php` paths, or mock `setTimeout` fake submits active.

### Step 9: Verify Before Finishing
Confirm and communicate to the user:
1. Endpoint URL or env variable placeholder location (`YOUR_FORM_ID`) so they know what value to paste from `https://app.veratekform.com`.
2. Checklist of active form features (`_gotcha` honeypot, `Accept: application/json` or `_redirect`, validation, error state rendering, `multipart/form-data` if files exist).
3. Reminder on dashboard setup: Allowed Domains (`localhost:<port>` + production apex/`www`), target notification email/webhook/Discord/Google Sheets, and testing note (do not submit raw `curl` without keeping Spam Shield in mind; see [references/api-reference.md](references/api-reference.md)).

---

## Plan & Feature Accuracy Guardrails (v1.0)

Never promise unsupported quotas or unreleased integrations to users:

| Plan Tier | Monthly Submissions | Active Forms | File Storage | Key Features |
| :--- | :--- | :--- | :--- | :--- |
| **Starter (Free)** | 50 / mo (+5 grace) | 1 endpoint | 0 B (no uploads) | PostgreSQL storage, Honeypot, Email alerts, Real-time Webhooks, Discord, Google Sheets, CSV/JSON export |
| **Pro** | 1,000 / mo (+50 grace) | Unlimited | 1 GB | All Starter + AI Spam Filter, Allowed Domains (CORS), Auto-responders, File uploads (up to 25 MB/file) |
| **Enterprise / Agency** | Unlimited (Fair Use) | Unlimited | 100 GB | All Pro + Multi-client Workspaces, Custom SMTP white-label emails, Priority support |

**Active v1.0 Notification Integrations**: Email, Real-Time Webhooks (`webhook`), Discord Rich Embeds (`discord`), Google Sheets (`googlesheets` via Apps Script webhook URL).
**Not in v1.0 General Release**: Do **not** represent WhatsApp API, native Slack, Telegram Bot, Microsoft Teams, Zapier, Make, n8n, HubSpot, Airtable, WordPress Plugin, Webflow App, or Shopify App toggles as shipping built-in v1.0 integrations (automation platforms such as Make or n8n can only be connected manually via VeratekForm's Custom Webhook endpoint URL).

---

## Reference Library (Progressive Disclosure)

Load only the specific reference file(s) needed for the user's task:

- **Platform & Lifecycle**: [references/getting-started.md](references/getting-started.md)
- **Endpoint Behavior & Special Fields**: [references/endpoints.md](references/endpoints.md)
- **HTTP API Schema, CORS & cURL Testing**: [references/api-reference.md](references/api-reference.md)
- **Stack Guides**:
  - [references/html-forms.md](references/html-forms.md) (Static HTML5)
  - [references/javascript.md](references/javascript.md) (Vanilla JS + Fetch + FormData)
  - [references/react.md](references/react.md) (React 18+ Hooks & State)
  - [references/nextjs.md](references/nextjs.md) (Next.js App Router Client & Server caveats)
  - [references/astro.md](references/astro.md) (Static `.astro` & Client Islands)
  - [references/angular.md](references/angular.md) (Standalone Reactive Forms & `HttpClient`)
- **Validation, Uploads & Protection**:
  - [references/validation.md](references/validation.md) (HTML5 validation, work email & blocklist policies)
  - [references/file-uploads.md](references/file-uploads.md) (Formats, magic bytes, SVG sanitization, size/count/storage limits)
  - [references/spam-protection.md](references/spam-protection.md) (`_gotcha` honeypot & 9-layer Edge Spam Shield modes)
- **Notifications, Errors & Debugging**:
  - [references/integrations.md](references/integrations.md) (Email, Webhooks + HMAC-SHA256, Discord, Google Sheets)
  - [references/error-handling.md](references/error-handling.md) (Every HTTP status code, JSON error key & recovery UI)
  - [references/troubleshooting.md](references/troubleshooting.md) (Common integration bugs & diagnostics)

## Complete Runnable Examples

Adapt these verified starter templates under `examples/`:

- [examples/html-contact/index.html](examples/html-contact/index.html) - Accessible zero-JS HTML5 contact form (`_gotcha` + `_redirect`)
- [examples/js-quote-request/](examples/js-quote-request/index.html) - Vanilla JS quote request form with `fetch()` JSON handling ([submit-quote.js](examples/js-quote-request/submit-quote.js))
- [examples/react-contact/ContactForm.jsx](examples/react-contact/ContactForm.jsx) - React accessible contact form with full error status mapping
- [examples/nextjs-app-router/](examples/nextjs-app-router/ContactForm.jsx) - Next.js App Router `"use client"` component ([page.jsx](examples/nextjs-app-router/page.jsx), [.env.example](examples/nextjs-app-router/.env.example))
- [examples/astro-contact/contact.astro](examples/astro-contact/contact.astro) - Zero-JS Astro contact page
- [examples/angular-booking/](examples/angular-booking/booking-form.component.ts) - Angular standalone booking/consultation Reactive Form ([booking-form.component.html](examples/angular-booking/booking-form.component.html))
