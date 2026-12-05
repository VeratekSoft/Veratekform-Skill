# VeratekForm Endpoints & Submission Contract

## Endpoint Format

Every active VeratekForm form accepts HTTP `POST` submissions at:

```text
https://veratekform.com/f/{form_id}
```

- `{form_id}` can be either the custom/generated endpoint slug (for example `contact-us-x9k2`) or the form's UUID.
- Trailing slashes are stripped cleanly by the server.
- Form status must be `active`. Paused forms reject requests with HTTP `400` (`form_paused`).

> **Security Rule**: `https://veratekform.com/f/{form_id}` is a public ingestion identifier meant for frontend forms. Never embed Supabase service keys, database tokens, webhook signing secrets, or SMTP passwords in browser code or environment variables exposed to the client.

---

## Supported Request Body Formats

### 1. URL-Encoded HTML Forms (`application/x-www-form-urlencoded`)
Standard browser submission when `<form action="https://veratekform.com/f/{form_id}" method="POST">` has no file inputs.

### 2. Multipart Form Data (`multipart/form-data`)
Required when submitting `<input type="file">` fields, and standard when sending `new FormData(form)` via `fetch()`:
- In HTML: `<form action="..." method="POST" enctype="multipart/form-data">`
- In JavaScript `fetch()`: pass `body: new FormData(form)` and **omit** any manual `Content-Type` header so the browser injects `multipart/form-data; boundary=...`.
- Unselected empty file inputs (zero filename and zero size) are ignored cleanly by the server.

### 3. JSON Payloads (`application/json`)
For JavaScript/SPA fetches without file attachments:
- **Flat JSON** (recommended for simplicity):
  ```json
  {
    "name": "Ada Lovelace",
    "email": "ada@analytical.org",
    "message": "Interested in an Enterprise quote."
  }
  ```
- **Wrapped JSON** (also accepted by server):
  ```json
  {
    "data": {
      "name": "Ada Lovelace",
      "email": "ada@analytical.org",
      "message": "Interested in an Enterprise quote."
    }
  }
  ```

Empty requests or payloads with zero keys and zero files return HTTP `400` (`missing_data` or `empty_data`).

---

## Reserved Control Parameters

VeratekForm inspects and strips internal control keys before persisting `submissions.data` so admin inboxes stay clean:

| Field Name | Purpose | Behavior |
| :--- | :--- | :--- |
| `_gotcha` | Primary honeypot field | Keep empty and hidden (`display:none`, `tabindex="-1"`, `autocomplete="off"`). Any non-empty value triggers +100 spam score. |
| `_honeypot` | Alternative honeypot field | Same server detection as `_gotcha`. |
| `honeypot` | Alternative honeypot field | Same server detection as `_gotcha`. |
| `_redirect` | Post-submit thank-you URL | On non-AJAX HTML form POSTs, triggers HTTP `302` redirect if value starts with `http://`, `https://`, or `/`. |
| `_next` | Redirect alias | Fallback alias for `_redirect` with identical validation. |
| `_vf_context`, `_vf_test_token`, `_lang`, `_form_name` | Internal runtime fields | Stripped prior to DB persistence. |

**Special User Fields**:
- **`name` attribute requirement**: Browsers and `FormData` omit inputs without `name`. Every user field must define a non-empty `name`.
- **Duplicate field names**: Repeating a `name` key in `multipart/form-data` (for example multi-select checkboxes `interests`) automatically aggregates values into a JSON array.
- **Reply-To & Email Alerts**: Always include `name="email"` on your sender email input so notifications, work-email validation, and Discord embeds identify the contact email cleanly.

---

## Choosing Between JSON Response and HTML Redirect

VeratekForm switches response format based on request headers:

- **AJAX / JSON Mode**: Triggered whenever `Accept: application/json` **or** `Content-Type: application/json` is present.
  - Returns HTTP `200` with JSON `{ "success": true, "submission": { ... }, "attachments": [ ... ], "redirect": string | null }`.
  - Errors return structured JSON `{ "success": false, "error": "...", "message": "..." }`.
- **Standard Browser POST Mode**: Used when submitting a native HTML `<form>` without `Accept: application/json`.
  - If `_redirect` or `_next` is valid (`http://`, `https://`, or relative `/...`), responds with HTTP `302` `Location: <redirectUrl>`.
  - Otherwise renders a clean confirmation or error HTML response page.
