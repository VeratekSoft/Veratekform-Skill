# Troubleshooting Common VeratekForm Issues

Use this diagnostic checklist whenever a form submission fails, loses fields, or suppresses notifications.

---

## 1. HTTP `403 Forbidden` (`domain_not_allowed`)

**Symptoms**: Works in local mock or open settings, fails after turning on Allowed Domains (CORS).

**Check & Fix**:
1. **Local dev port mismatch**: `localhost:5173`, `localhost:3000`, `localhost:4321`, and `localhost:4200` do **not** match bare `localhost`. Enter the exact `host:port` (for example `localhost:5173`) in **Form Settings -> Allowed Domains**.
2. **`www.` vs apex mismatch**: Adding `yourdomain.com` does **not** automatically allow `www.yourdomain.com`. Add both `yourdomain.com` and `www.yourdomain.com`, or add `*.yourdomain.com` alongside `yourdomain.com`.
3. **Next.js Server Actions / `curl` / backend proxies**: Server-to-server calls do not send a browser `Origin` or `Referer` header. If Allowed Domains is non-empty, send the request from a `"use client"` browser component instead (or clear Allowed Domains if server-side ingestion is intentionally used).

---

## 2. Missing Input Fields in Inbox or Email Alerts

**Symptoms**: Submission succeeds with HTTP `200`, but some inputs are absent in VeratekForm Inbox or webhooks.

**Check & Fix**:
1. **Missing `name` attribute**: Verify every `<input>`, `<select>`, and `<textarea>` has `name="field_key"`. Having only `id="..."` or `placeholder="..."` is not enough.
2. **Disabled inputs during `submit` handler**: Never disable form inputs *before* calling `new FormData(form)`. HTML/DOM excludes `disabled` elements from `FormData`. Set `disabled` only **after** reading `new FormData(form)` (or disable only the submit `<button>`).
3. **Reserved field prefix collision**: Never name real user fields `_gotcha`, `_honeypot`, `honeypot`, `_redirect`, or `_next` because VeratekForm strips control parameters before storage.

---

## 3. HTTP `405 Method not allowed`

**Cause**: The browser submitted a `GET` request (typically `https://veratekform.com/f/{form_id}?email=...`) instead of `POST`.
**Fix**: Ensure `<form action="..." method="POST">` includes `method="POST"` explicitly.

---

## 4. Redirect (`_redirect`) Is Ignored After Submit

**Symptoms**: User gets JSON `{ "success": true, ... }` or no browser navigation occurs.

**Check & Fix**:
1. **`Accept: application/json` was sent**: `_redirect` / `_next` only returns HTTP `302` for native HTML submissions without `Accept: application/json` or `Content-Type: application/json`. For JS `fetch()` forms, handle client-side navigation in JS (`window.location.href = '/thanks'` or Next.js `router.push('/thanks')`) after `response.ok`.
2. **Invalid URL format**: `_redirect` values must start with `http://`, `https://`, or `/` (for example `/thank-you`). Relative paths like `thanks.html` are ignored.

---

## 5. Notifications (Email / Webhook / Discord) Did Not Fire

**Symptoms**: Submission returns `200`, maybe even visible in Spam folder, but no email or Discord message arrived.

**Check & Fix**:
1. **Spam isolation**: When `is_spam` is `true` (score >= `50` in `balanced` mode), VeratekForm intentionally suppresses all emails, webhooks, and Discord alerts. Check if `_gotcha` was accidentally pre-filled by a browser autofill extension (`autocomplete="off"` + `tabindex="-1"` + `display:none` required) or if repeated `curl` tests with links crossed score `50`.
2. **Form settings**: Confirm notification Email, Webhook `is_enabled`, or Discord `is_enabled` (and valid `https://discord.com/api/webhooks/{id}/{token}` URL format) are saved and toggled ON in Dashboard.
3. **Quota exceeded**: Forms hitting monthly quota return HTTP `429` (`monthly_limit_reached`) and stop firing alerts until quota resets or plan upgrades.

---

## 6. File Uploads Rejected (`403`, `413`, `415`)

**Check & Fix**:
1. **HTTP `403 plan_upgrade_required`**: Owner is on Starter (Free) (`0 B` storage). File uploads require **Pro (1 GB)** or **Enterprise (100 GB)**.
2. **File input missing from `FormData` or empty payload**: Ensure `<form enctype="multipart/form-data" method="POST">` for native HTML, and in `fetch()` **never** set `'Content-Type': 'multipart/form-data'` manually (let `FormData` set its own boundary).
3. **HTTP `415`**: Executable/HTML/JS extension blocked, renamed binary failed magic-byte check, or form's allowed categories don't include that type.
4. **HTTP `413`**: Single file > form `maxFileSizeMb` (max `25 MB`), or account storage quota is full (free space under `/files`).
