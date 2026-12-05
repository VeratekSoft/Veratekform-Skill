# HTTP Status Codes & Error Handling Reference (v1.0)

When `Accept: application/json` or `Content-Type: application/json` is included on the request, VeratekForm returns structured JSON errors (`{ "success": false, "error": "...", "message": "..." }`). Standard browser HTML POSTs without JSON headers render a localized HTML error card instead.

---

## Complete Status & Error Code Matrix

| HTTP | `error` Code | Cause | Recommended UI / Developer Action |
| :--- | :--- | :--- | :--- |
| `400` | `missing_endpoint` | Endpoint slug/ID absent in request path | Verify URL matches `https://veratekform.com/f/{form_id}`. |
| `400` | `form_paused` | Form status is paused (`status !== "active"`) | Re-activate the form inside `https://app.veratekform.com`. |
| `400` | `missing_data` / `empty_data` | Empty body or zero named inputs/files sent | Confirm fields have `name` attributes and aren't `disabled`. |
| `400` | `too_many_files` | Uploaded file count exceeds form `maxFiles` (`1-20`) | Enforce client file count limit before submitting. |
| `400` | `empty_file` | Uploaded file has `0` bytes | Validate `file.size > 0` before calling `fetch()`. |
| `400` | `missing_form_owner` | Form has no associated owner account | Recreate or verify form ownership in Dashboard. |
| `403` | `domain_not_allowed` | Request `Origin` / `Referer` missing or unlisted | Add current origin (and `localhost:PORT`, apex + `www.`) to Allowed Domains, or use Client Components instead of server-side requests. |
| `403` | `plan_upgrade_required` | File uploaded to a **Starter (Free)** (`0 B`) form | Upgrade form owner account to **Pro** (`1 GB`) or **Enterprise** (`100 GB`), or remove file inputs. |
| `404` | `form_not_found` | Endpoint slug or UUID does not exist | Double-check `YOUR_FORM_ID` against Dashboard -> Integration. |
| `405` | `Method not allowed` | Request sent via `GET` or non-`POST` method | Add `method="POST"` on `<form>` or `method: 'POST'` in `fetch()`. |
| `413` | `file_too_large` | File exceeds form `maxFileSizeMb` (up to `25 MB`) | Validate `file.size` client-side (`<= 25 MB`) and notify user cleanly. |
| `413` | `storage_quota_exceeded` | Account `1 GB` Pro or `100 GB` Enterprise storage is full | Delete old attachments in Inbox or **Files & Storage** (`/files`), or upgrade plan. |
| `415` | `blocked_file_type` | Dangerous executable/script extension (e.g. `.exe`, `.sh`, `.html`, `.js`) | Restrict `<input accept="...">` and explain safe file rules. |
| `415` | `unsupported_file_type` | Extension not enabled in form `allowedTypes` | Match client `accept` attribute to form's enabled categories (`image`, `svg`, `pdf`, `document`, `archive`). |
| `415` | `invalid_file_signature` | File content magic bytes mismatch declared extension | Reject renamed executables or corrupted files cleanly. |
| `415` | `invalid_svg_file` | SVG contains `<script>` or disguised HTML markup | Provide valid clean SVG artwork. |
| `422` | `work_email_required` | Disposable/temporary email rejected by `require_work_email` | Highlight email input; ask user for a non-disposable work/personal address. |
| `422` | `email_blocked` | Email or domain listed in form's `blocked_emails` | Show polite rejection near email input without clearing other fields. |
| `422` | `spam_detected` | In `strict` spam mode, score >= `85` | Ensure `_gotcha` stays empty; reduce repetitive links/text or adjust mode in Dashboard. |
| `429` | `monthly_limit_reached` | Plan monthly quota + grace margin exhausted (`50+5` Free, `1000+50` Pro) | Prompt site owner to check billing cycle renewal date (`limit_info.period_end`) or upgrade tier. |
| `500` | Various server errors | Unexpected server or storage verification error | Keep user form input intact and offer retry messaging. |

---

## Defensive Client Response Parsing Pattern

Never call `await response.json()` unconditionally without guarding against non-JSON error responses (e.g., network proxy or `502` HTML responses):

```javascript
const payload = await response.json().catch(() => ({}));

if (!response.ok || !payload.success) {
  const code = payload?.error || `http_${response.status}`;
  const friendlyMessage = payload?.message || `Unable to submit (code: ${code}).`;
  // Render error in UI without resetting user inputs
}
```
