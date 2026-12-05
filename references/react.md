# React Integration Guide

Build interactive React forms (Vite, Create React App, or SPA components) backed by VeratekForm with inline loading states, client validation, and explicit error mapping.

## Recommended Component Pattern

Using `new FormData(e.currentTarget)` keeps state simple, supports optional file inputs, and avoids manually wiring every controlled field into JSON:

```jsx
import { useState } from 'react';

const FORM_ENDPOINT =
  import.meta.env.VITE_VERATEKFORM_ID || 'YOUR_FORM_ID';

export default function ContactForm() {
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === 'loading') return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    setStatus('loading');
    setErrorMessage('');

    try {
      const response = await fetch(
        `https://veratekform.com/f/${FORM_ENDPOINT}`,
        {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData,
        }
      );

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.success) {
        setStatus('success');
        form.reset();
        return;
      }

      setStatus('error');
      setErrorMessage(
        data.message || data.error || `Submission failed (HTTP ${response.status}).`
      );
    } catch {
      setStatus('error');
      setErrorMessage('Network error. Please check your connection and retry.');
    }
  };

  if (status === 'success') {
    return (
      <div role="status" className="vf-success">
        <h3>Message sent</h3>
        <p>Thank you for reaching out. We will reply shortly.</p>
        <button type="button" onClick={() => setStatus('idle')}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        name="_gotcha"
        style={{ display: 'none' }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div>
        <label htmlFor="vf-name">Full Name</label>
        <input id="vf-name" type="text" name="name" required disabled={status === 'loading'} />
      </div>

      <div>
        <label htmlFor="vf-email">Email Address</label>
        <input id="vf-email" type="email" name="email" required disabled={status === 'loading'} />
      </div>

      <div>
        <label htmlFor="vf-message">Message</label>
        <textarea id="vf-message" name="message" rows={4} required disabled={status === 'loading'} />
      </div>

      {status === 'error' && (
        <p role="alert" className="vf-error">{errorMessage}</p>
      )}

      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
```

---

## React-Specific Best Practices

1. **Keep `name` attributes on controlled inputs**: Even if an app tracks `useState` values for live formatting or character counters, keep `name="..."` on every `<input>`, `<select>`, and `<textarea>` so `FormData` captures them cleanly.
2. **File uploads in React**: Never assign `value` programmatically to `<input type="file">`. Resetting with `form.reset()` clears file selection after success. Ensure no custom `Content-Type` header overrides browser `multipart/form-data` boundaries.
3. **Never bundle private secrets**: Only endpoint identifiers (`VITE_VERATEKFORM_ID`) belong in frontend `.env` files. Never embed Supabase service keys, database URLs, or webhook secrets in React code.
4. **Testing locally with CORS**: When Allowed Domains is enabled in VeratekForm Settings, whitelist `localhost:5173` (or your dev server port). Notice `localhost` without the port does not match `localhost:5173`.
