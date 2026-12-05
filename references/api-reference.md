# VeratekForm HTTP API Reference (v1.0)

## Endpoint Specification

- **Base Submission URL**: `POST https://veratekform.com/f/{form_id}`
- **CORS Preflight**: `OPTIONS https://veratekform.com/f/{form_id}` -> HTTP `200` / `204`
- **Disallowed Methods**: `GET`, `PUT`, `PATCH`, `DELETE` -> HTTP `405 Method not allowed`

### Recommended Headers (JSON / AJAX Clients)

```http
Accept: application/json
```

When sending raw JSON:

```http
Content-Type: application/json
Accept: application/json
```

When sending `FormData` (with or without files):

```http
Accept: application/json
```
Do **not** set `Content-Type: multipart/form-data` manually in JavaScript `fetch()`; let the browser generate the multipart boundary automatically.

---

## Request & Response Schemas

### Success Response (`200 OK` JSON Mode)

```json
{
  "success": true,
  "submission": {
    "id": "b6d9d1f4-8e20-48a2-9d72-4f9e2f1e10a1",
    "form_id": "2c8d45f1-214e-4d58-a5a2-4a83b419b0e0",
    "data": {
      "name": "Alex Morgan",
      "email": "alex@company.com",
      "message": "Hello VeratekForm"
    },
    "is_spam": false,
    "spam_score": 0,
    "browser": "Chrome",
    "device": "Desktop",
    "country": "DE",
    "created_at": "2026-11-15T14:22:01.123Z"
  },
  "attachments": [],
  "redirect": null
}
```

When files are attached (Pro / Enterprise plans), `attachments` contains attachment descriptors (`id`, `filename`, `safe_filename`, `mime_type`, `size_bytes`, `sha256`, `is_svg`) and the submission `data` stores attachment reference summaries (`_vf_attachment: true`) while raw binaries reside in private `form-attachments` storage.

### Redirect Response (`302 Found` Native HTML Form Mode)

Sent when neither `Accept: application/json` nor `Content-Type: application/json` is present and `_redirect` or `_next` starts with `http://`, `https://`, or `/`:

```http
HTTP/1.1 302 Found
Location: https://example.com/thank-you
```

---

## Domain Whitelist (CORS) Matching Rules

When Allowed Domains (`allowed_domains`) are configured in **Form Settings**:

1. **Header inspection**: The server reads `Origin` first, falling back to `Referer`.
2. **Missing origin header**: If `allowed_domains` is non-empty and neither `Origin` nor `Referer` is sent (common in `curl`, Postman without headers, or server-to-server requests such as Next.js Server Actions), the request is blocked with **HTTP `403` `domain_not_allowed`**.
3. **Exact apex vs subdomain matching**:
   - `example.com` authorizes `https://example.com` and `http://example.com`, **not** `www.example.com`. Add `www.example.com` explicitly or use `*.example.com`.
   - `*.example.com` authorizes subdomains (such as `app.example.com`) and **not** apex `example.com`.
   - Explicit ports are matched strictly: `localhost:5173` matches `http://localhost:5173`, not `localhost:3000`.
   - Adding protocol (`https://example.com`) restricts both scheme and host.
4. **Empty allowlist**: Permits all origins with `Access-Control-Allow-Origin: *`.

---

## Testing Endpoints with cURL

### Test Flat JSON Submission

```bash
curl -X POST https://veratekform.com/f/YOUR_FORM_ID \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -H "Origin: https://yourdomain.com" \
  -d '{
    "name": "Alex Morgan",
    "email": "alex@company.com",
    "message": "Testing JSON submission endpoint"
  }'
```

### Test URL-Encoded Form Submission

```bash
curl -X POST https://veratekform.com/f/YOUR_FORM_ID \
  -H "Accept: application/json" \
  -H "Origin: https://yourdomain.com" \
  -d "name=Alex+Morgan" \
  -d "email=alex@company.com" \
  -d "message=Testing+urlencoded+submission"
```

### Important cURL & Automated Test Caveat
VeratekForm's Spam Shield adds `+30` points for automated script `User-Agent` strings (`curl/...`, `python-requests`, `postmanruntime`, `wget`, `scrapy`, `aiohttp`, `httpclient`) and `+15` for empty `User-Agent`.
- Under default `balanced` spam mode (threshold `50`), a single clean `curl` test with a legitimate non-disposable email scores `30` (classified `SUSPICIOUS` rather than spam) and succeeds.
- Combining `curl/` with extra flags (4+ URLs, disposable domain, burst >= 5/min) crosses threshold `50` and marks `is_spam: true` (suppressing emails/webhooks), or under `strict` mode triggers HTTP `422` at score >= 85.
- Pass `-H "Origin: https://yourdomain.com"` whenever the form restricts Allowed Domains.
