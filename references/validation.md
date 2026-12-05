# Form Validation & Email Security Policies

VeratekForm pairs lightweight client-side HTML5/framework validation with strict server-side email and security enforcement before counting monthly quota or storing records.

---

## Client-Side Validation Best Practices

Ensure every generated form validates cleanly in the browser before triggering a network request:

1. **HTML5 Native Constraints**:
   - `required` on mandatory fields
   - `type="email"` for email inputs
   - `type="tel"` or `type="url"` where appropriate
   - `minlength` / `maxlength` on messages and names
   - `autocomplete="..."` (`name`, `email`, `organization`, `tel`) for frictionless UX
2. **Accessible Field Errors**:
   - Pair `<label for="id">` with every input.
   - Use `aria-invalid="true"` and `aria-describedby="error-id"` when showing custom JS/React/Angular validation feedback.
   - Announce submit errors via `role="alert"` and success messages via `role="status"`.

---

## Server-Side Email Security (`require_work_email` & `blocked_emails`)

VeratekForm v1.0 executes centralized server-side email validation (`validateSubmissionSecurity`) **before** checking monthly submission limits, running spam classification, writing to PostgreSQL, or firing notifications. Blocked email submissions consume **zero monthly quota**.

### 1. Work Email Protection (`require_work_email`)
When enabled in **Form Details -> Settings -> Security & Domain Restrictions**:
- **Blocked automatically**: Known disposable, temporary, and spam-prone mailbox domains:
  - Wildcards & domains including `mailinator.com` (`*.mailinator.com`), `yopmail.com` / `.fr` / `.net` (`*.yopmail.com`), `guerrillamail.*`, `10minutemail.*`, `10minemail.*`, `10minmail.*`, `tempmail.*`, `temp-mail.*`, `trashmail.*`, `getnada.com`, `maildrop.cc`, `mailnesia.com`, `dispostable.com`, `throwawaymail.com`, `burnermail.io`, `fakeinbox.com`, `dropmail.me`, `inboxkitten.com`, `generator.email`, `crazymailing.com`, `moakt.com`, `nada.ltd`, `sharklasers.com`, `grr.la`, `163.com`, `126.com`, `yeah.net`.
- **Permitted consumer webmail**: Legitimate personal providers (such as `gmail.com`, `outlook.*`, `yahoo.*`, `icloud.com`, `proton.me`) remain protected and allowed by `require_work_email` unless explicitly added to the custom blocklist.
- **HTTP Error Contract**:
  ```json
  {
    "success": false,
    "error": "work_email_required",
    "message": "should be a work email, not an email from a free email provider.",
    "rejected_email": "user@mailinator.com"
  }
  ```
  Status: `422 Unprocessable Entity` (in JSON mode; HTML error card if standard HTML submit).

### 2. Custom Blocked Email / Domain List (`blocked_emails`)
Admins can add exact addresses (`spammer@domain.com`) or domain rules (`competitor.com`, `@competitor.com`, `*@competitor.com`, `*.competitor.com`):
- Matches exact emails as well as domain + subdomains.
- Overrides even generally permitted providers (for example blocking `gmail.com` when only corporate domains are allowed for a specific form).
- **HTTP Error Contract**:
  ```json
  {
    "success": false,
    "error": "email_blocked",
    "message": "This email address or domain has been blocked by the form administrator.",
    "rejected_email": "someone@competitor.com"
  }
  ```
  Status: `422 Unprocessable Entity`.

### Client UX Guidance for `422` Email Rejections
- Map `work_email_required` to a clear message next to the email field, such as: *"Temporary or disposable email addresses are not accepted. Please use a valid work or permanent email address."*
- Map `email_blocked` cleanly without wiping the visitor's message textarea so they can correct their email address immediately.
