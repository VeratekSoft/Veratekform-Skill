# Anti-Spam Protection & Honeypot Setup

VeratekForm blocks automated bot traffic without user-facing image CAPTCHAs using an invisible honeypot field combined with a 9-layer deterministic server-side Edge Spam Shield (`analyzeEdgeSpam`).

---

## Invisible Honeypot Implementation

Include an empty hidden field named `_gotcha` inside every HTML, React, Next.js, Astro, and Angular form:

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

Server behavior:
- `_gotcha` (as well as `_honeypot` and `honeypot`) is extracted before persisting `submissions.data`, so human submissions stay clean.
- Any non-empty string sent in `_gotcha` / `_honeypot` / `honeypot` immediately adds `+100` to the submission's spam score.
- **Rules**: Never add `required`, never bind visible UI labels to `_gotcha`, and use `autocomplete="off"` + `tabindex="-1"` so browser autofill and keyboard navigation skip it.

---

## 9-Layer Edge Spam Shield (`analyzeEdgeSpam`)

Every submission is scored on a `0-100` scale across nine deterministic checks (in addition to pre-quota work-email & custom blocklist rules):

| Layer | Signal Inspected | Points Added |
| :--- | :--- | :--- |
| 1 | Honeypot trap (`_gotcha`, `_honeypot`, `honeypot`) filled | `+100` |
| 2 | Empty payload (0 keys) | `+100` |
| 3 | Invisible zero-width or bidirectional Unicode evasion chars | `+45` |
| 4 | High URL volume (>= 4 URLs: `+45`; >= 2 URLs in <= 15 words: `+35`) | `+35` or `+45` |
| 5 | Excessive punctuation/symbol flood (8+ repeated) or character flood (10+ repeated) | `+25` |
| 6 | Long unstructured sequence (> 55 chars without URL/`@`) | `+30` |
| 7 | Missing `User-Agent` (`+15`) or automated script UA (`curl/`, `python-requests`, `postmanruntime`, `scrapy`, `aiohttp`, `wget`, `httpclient`) | `+15` or `+30` |
| 8 | Disposable / temporary email domain detected | `+60` |
| 9 | IP submission burst (>= 5 req/min: `+35`) + previous IP spam strikes (`+15`/strike, max `+30`) | Up to `+65` |

---

## Spam Filter Modes (Dashboard Form Settings)

| Mode | Spam Threshold | Action on Flagged Submissions |
| :--- | :--- | :--- |
| `balanced` (default) | Score >= `50` | Stored in PostgreSQL Spam folder (`is_spam: true`). **All Email, Webhook, and Discord notifications are suppressed.** |
| `strict` | Score >= `40` (quarantine), Score >= `85` (reject) | Score `40-84` quarantined silently (`is_spam: true`); score >= `85` rejected immediately with **HTTP `422` (`spam_detected`)** and zero storage. |
| `monitoring` | Score >= `50` verdict logged | Allowed into Inbox (`is_spam: false`, verdict tracked for inspection). |
| `disabled` | No quarantine | Allowed (`is_spam: false`). |

For Pro and Enterprise forms using **strict** mode, always handle HTTP `422` (`spam_detected`) cleanly in client error handlers.
