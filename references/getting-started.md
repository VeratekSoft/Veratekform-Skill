# Getting Started with VeratekForm (v1.0)

## What VeratekForm Is

VeratekForm is a serverless form backend and submission ingestion platform built by **VeratekSoft UG (haftungsbeschrankt)** (Venloer Str. 83, 41751 Viersen, Germany). It lets frontend and full-stack developers collect, validate, filter, store, and route HTML/JavaScript form submissions without deploying custom backend servers, PHP scripts, or SMTP relays.

All submission endpoints, PostgreSQL databases, and private attachment buckets operate on infrastructure hosted in **Frankfurt am Main, Germany** with encrypted transport (TLS), zero advertising or tracking cookies on form endpoints, and an Article 28 GDPR Data Processing Agreement (DPA / AVV) accessible inside the dashboard.

- **Marketing & Documentation**: `https://veratekform.com`
- **Dashboard & Form Management**: `https://app.veratekform.com`
- **Public Submission Endpoint**: `https://veratekform.com/f/{form_id}`

---

## End-to-End Request Lifecycle

When a visitor submits a form to `POST https://veratekform.com/f/{form_id}`, VeratekForm processes the request server-side in deterministic stages:

1. **Method & Endpoint Lookup**: Rejects non-`POST` requests (HTTP `405`, except `OPTIONS` CORS preflight) and resolves `{form_id}` by endpoint slug or form UUID. Paused forms return HTTP `400` (`form_paused`).
2. **Origin / Domain Whitelist Check**: If Allowed Domains are configured on the form, inspects the `Origin` header (falling back to `Referer`). Missing or unlisted origins fail with HTTP `403` (`domain_not_allowed`).
3. **Payload Parsing**: Accepts `application/x-www-form-urlencoded`, `multipart/form-data`, or `application/json` (supporting both flat objects and `{ data: { ... } }` wrappers).
4. **Work Email & Blocklist Validation**: Runs before quota accounting. Rejects matching entries with HTTP `422` (`work_email_required` or `email_blocked`) without consuming monthly quota or triggering notifications.
5. **Monthly Quota & Plan Entitlement Checks**:
   - Checks account monthly submissions (plan limit + grace margin). Exhausted quotas return HTTP `429` (`monthly_limit_reached`) and notify the owner (at 80% and 100%).
   - If files are attached, verifies the owner is on **Pro** (`1 GB`) or **Enterprise** (`100 GB`); **Starter (Free)** returns HTTP `403` (`plan_upgrade_required`).
6. **9-Layer Spam Shield**: Evaluates `_gotcha`/`_honeypot`/`honeypot`, invisible Unicode, link density, repetition floods, long unstructured strings, automated User-Agents, disposable domains, and IP burst velocity. Spam submissions are flagged and suppressed from all email/webhook/Discord notifications (or rejected immediately with HTTP `422` in `strict` mode when score >= 85).
7. **Storage & File Validation**: Validates MIME/magic-bytes (`25 MB` max/file, `1-20` files/submission), sanitizes `.svg` markup against XSS, atomically reserves quota, uploads files to private `form-attachments` storage, and inserts the submission into PostgreSQL.
8. **Notification Dispatch**: Sends configured v1.0 alerts for clean submissions (Email via Resend, Real-Time Webhooks, Discord Rich Embeds, Google Sheets).
9. **Client Response**: Returns HTTP `200` JSON for `Accept: application/json` / `Content-Type: application/json` calls, or HTTP `302` redirect (`_redirect` / `_next`) or confirmation page for standard HTML forms.

---

## Plan Capabilities & Quotas (v1.0)

AI agents must align code recommendations with the actual plan limits of the target account:

| Capability | Starter (Free, 0 EUR/mo) | Pro (15 EUR/mo or 12 EUR/mo annual) | Enterprise / Agency (59 EUR/mo or 49 EUR/mo annual) |
| :--- | :--- | :--- | :--- |
| Monthly submissions | 50 (+ 5 grace = 55 hard block) | 1,000 (+ 50 grace = 1,050 hard block) | Unlimited (Fair Use) |
| Active form endpoints | 1 | Unlimited | Unlimited |
| File uploads & storage | Not included (0 B) | 1 GB (`1,073,741,824` B) | 100 GB (`107,374,182,400` B) |
| Honeypot anti-spam | Included | Included | Included |
| AI heuristic spam filtering | Not included | Included | Included |
| Allowed Domains (CORS) | Not included | Included (unlimited) | Included (unlimited) |
| Automated email auto-responders | Not included | Included | Included |
| Multi-client isolated workspaces | Not included | Not included | Included |
| Custom SMTP white-label mail | Not included | Not included | Included |
| Real-time Webhooks, CSV/JSON export | Included | Included | Included + retry logic |

---

## Dashboard Setup Summary for Users

Whenever generating code for a new form, remind the user to complete these steps in `https://app.veratekform.com`:

1. Create a form in the dashboard and copy the endpoint slug or full URL (`https://veratekform.com/f/{form_id}`).
2. Set the target notification email or connect active integrations (Webhook, Discord, Google Sheets).
3. Under **Form Details -> Settings**, configure:
   - **Allowed Domains (CORS)** if restricting submissions (remember both `yourdomain.com` and `www.yourdomain.com`, plus `localhost:PORT` while testing).
   - **Spam Mode** (`balanced` recommended; `strict` rejects high-confidence spam at HTTP 422).
   - **Work Email / Blocked Emails** if filtering free/disposable addresses or specific domains.
   - **Builder & Files** settings (`maxFiles`, `maxFileSizeMb`, allowed categories) on Pro/Enterprise plans.
