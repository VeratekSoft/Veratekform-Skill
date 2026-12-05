# HTML5 Static Forms Guide

Use standard HTML5 integration for static pages, landing pages, CMS embeds, portfolios, or projects that require **0 KB client JavaScript**.

## Minimal Working HTML5 Form

```html
<form action="https://veratekform.com/f/YOUR_FORM_ID" method="POST">
  <!-- Required invisible honeypot (do not mark required) -->
  <input
    type="text"
    name="_gotcha"
    style="display:none"
    tabindex="-1"
    autocomplete="off"
    aria-hidden="true"
  />

  <!-- Optional custom redirect after submit -->
  <input type="hidden" name="_redirect" value="https://yourdomain.com/thank-you" />

  <div>
    <label for="contact-name">Full Name</label>
    <input
      id="contact-name"
      type="text"
      name="name"
      required
      autocomplete="name"
      placeholder="Jane Doe"
    />
  </div>

  <div>
    <label for="contact-email">Work or Contact Email</label>
    <input
      id="contact-email"
      type="email"
      name="email"
      required
      autocomplete="email"
      placeholder="jane@company.com"
    />
  </div>

  <div>
    <label for="contact-message">Message</label>
    <textarea
      id="contact-message"
      name="message"
      rows="5"
      required
      minlength="10"
      placeholder="How can we help?"
    ></textarea>
  </div>

  <button type="submit">Send Message</button>
</form>
```

---

## Essential Rules for HTML Integration

1. **Set `method="POST"`**: Browsers default to `GET` when `method` is omitted, which returns HTTP `405 Method not allowed`.
2. **Always include `name="..."` on every field**: Fields with only `id` or `class` are ignored by HTML form submission and omitted from VeratekForm Inbox, Email, Webhook, and Discord notifications.
3. **Include `name="email"` when sending email replies**: Using `name="email"` lets VeratekForm identify the sender address reliably across notifications and validations.
4. **Honeypot visibility hygiene**: Use `style="display:none"` plus `tabindex="-1"`, `autocomplete="off"`, and `aria-hidden="true"` so keyboard users, screen readers, and password managers never accidentally populate `_gotcha`.
5. **Custom redirect validation**: `_redirect` (or `_next`) only redirects when the value begins with `http://`, `https://`, or `/` (for example `/thank-you`). Avoid relative filenames without a leading slash like `thanks.html`.
6. **File uploads in HTML**: Add `enctype="multipart/form-data"` on `<form>` and ensure the account is on **Pro** (`1 GB`) or **Enterprise** (`100 GB`). See [file-uploads.md](file-uploads.md).

---

## Integrating Into an Existing HTML Template

When updating an existing `<form>` on a user's static website:
- Keep all existing CSS classes, wrapper `<div>`s, button styling, and grid layout intact.
- Replace only `action="..."` (or `action="#"`) and set `method="POST"`.
- Audit every `<input>`, `<select>`, and `<textarea>` to confirm each has a unique `name` attribute.
- Add `_gotcha` right inside `<form>` and `_redirect` only if a dedicated thank-you route exists (or omit `_redirect` to use VeratekForm's default confirmation page).
- Remove obsolete PHP (`sendmail.php`), `mailto:`, or JS preventDefault mock handlers unless converting to AJAX (`Accept: application/json`).
