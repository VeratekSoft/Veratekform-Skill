# Vanilla JavaScript & Fetch API Integration Guide

Use progressive enhancement or client-side Fetch submission when the user wants inline confirmation messages, loading spinners, button locking, and field-level error display without full-page navigation.

## Recommended Pattern (`FormData` + `Accept: application/json`)

Using `new FormData(form)` supports both text fields and optional `<input type="file">` attachments cleanly:

```javascript
const form = document.querySelector('#quote-form');
const submitBtn = form.querySelector('[type="submit"]');
const statusBox = document.querySelector('#form-status');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  if (submitBtn.disabled) return;
  submitBtn.disabled = true;
  const originalLabel = submitBtn.textContent;
  submitBtn.textContent = 'Sending...';
  statusBox.textContent = '';
  statusBox.className = 'form-status';

  try {
    const formData = new FormData(form);
    const response = await fetch('https://veratekform.com/f/YOUR_FORM_ID', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
    });

    const payload = await response.json().catch(() => ({}));

    if (response.ok && payload.success) {
      statusBox.textContent = 'Request submitted successfully. We will reply shortly.';
      statusBox.classList.add('is-success');
      form.reset();
      return;
    }

    statusBox.classList.add('is-error');
    statusBox.textContent = mapVeratekError(response.status, payload);
  } catch (_err) {
    statusBox.classList.add('is-error');
    statusBox.textContent = 'Network error. Please check your connection and retry.';
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = originalLabel;
  }
});

function mapVeratekError(status, payload) {
  switch (payload?.error) {
    case 'domain_not_allowed':
      return 'Submission origin is not listed in VeratekForm Allowed Domains (CORS).';
    case 'work_email_required':
      return 'Please enter a corporate or personal email address rather than a disposable service.';
    case 'email_blocked':
      return 'This email address or domain cannot submit to this form.';
    case 'spam_detected':
      return 'Submission was flagged by automated spam protection.';
    case 'monthly_limit_reached':
      return 'This form has reached its monthly submission limit.';
    case 'plan_upgrade_required':
      return 'File uploads require a VeratekForm Pro or Enterprise plan.';
    case 'file_too_large':
    case 'too_many_files':
    case 'blocked_file_type':
    case 'unsupported_file_type':
    case 'invalid_file_signature':
    case 'invalid_svg_file':
    case 'storage_quota_exceeded':
      return payload.message || 'One or more uploaded files could not be accepted.';
    default:
      return payload?.message || `Submission failed (HTTP ${status}).`;
  }
}
```

---

## Submitting JSON Without File Inputs

If the application builds an explicit JavaScript object (for example multi-step wizard state or calculator output with no files), send JSON directly:

```javascript
const response = await fetch('https://veratekform.com/f/YOUR_FORM_ID', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  body: JSON.stringify({
    name,
    email,
    project_scope: scope,
    budget_tier: budget,
  }),
});
```

Never send a `FormData` object with `'Content-Type': 'application/json'` or `'Content-Type': 'multipart/form-data'`. Always match body type cleanly:
- `FormData` -> omit `Content-Type` header.
- `JSON.stringify(...)` -> include `'Content-Type': 'application/json'`.

---

## Preventing Double Submissions & Preserving Accessibility

1. **Guard re-entry**: Ignore duplicate `submit` events while an async request is in flight (`isSubmitting` flag or `submitBtn.disabled = true`).
2. **Announce feedback cleanly**: Attach `role="status"` / `aria-live="polite"` to `statusBox` so screen readers announce success or errors inline.
3. **Retain user input on error**: Only invoke `form.reset()` when `response.ok && payload.success`. Never wipe user text if a validation or network error occurs.
4. **Progressive HTML fallback**: Keep `action="https://veratekform.com/f/YOUR_FORM_ID" method="POST"` on `<form>` even when attaching a JS listener so the form remains functional before hydration completes.
