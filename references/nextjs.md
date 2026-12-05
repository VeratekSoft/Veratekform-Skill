# Next.js App Router Integration Guide

Integrate VeratekForm into Next.js (13, 14, 15+) websites across App Router or Pages Router without setting up Nodemailer, SMTP credentials, or custom API routes.

## Recommended Strategy: `"use client"` Component

Always default to a Client Component (`"use client"`) sending browser `fetch()` requests directly to VeratekForm with `NEXT_PUBLIC_VERATEKFORM_ID`:

- **Why Client Components work best**: Browser requests automatically send the authentic page `Origin` header, so **Allowed Domains (CORS)** verification in VeratekForm Settings works seamlessly in both local development (`localhost:3000`) and production (`yourdomain.com` / `www.yourdomain.com`).
- **Parent pages remain SSR/SSG**: Keep `app/contact/page.jsx` as a fast Server Component and import `<ContactForm />` inside it.

```jsx
"use client";

import { useState } from 'react';

export default function ContactForm() {
  const [submitting, setSubmitting] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);
    const formId = process.env.NEXT_PUBLIC_VERATEKFORM_ID || 'YOUR_FORM_ID';

    setSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch(`https://veratekform.com/f/${formId}`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));

      if (response.ok && payload.success) {
        setSucceeded(true);
        form.reset();
        return;
      }

      setErrorMessage(
        payload.message || payload.error || `Submission failed (HTTP ${response.status}).`
      );
    } catch {
      setErrorMessage('Network error: Unable to reach the form service.');
    } finally {
      setSubmitting(false);
    }
  };

  if (succeeded) {
    return (
      <div role="status">
        <h3>Message received</h3>
        <p>Thank you! We will respond shortly.</p>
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
      <label htmlFor="name">Name</label>
      <input id="name" name="name" type="text" required disabled={submitting} />

      <label htmlFor="email">Email</label>
      <input id="email" name="email" type="email" required disabled={submitting} />

      <label htmlFor="message">Message</label>
      <textarea id="message" name="message" rows={4} required disabled={submitting} />

      {errorMessage && <p role="alert">{errorMessage}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? 'Submitting...' : 'Send Message'}
      </button>
    </form>
  );
}
```

---

## Server Actions Caveat (`"use server"`)

Wait before proposing a Next.js Server Action (`"use server"`):
1. VeratekForm's `submit` Edge Function checks the HTTP `Origin` (or `Referer`) header whenever **Allowed Domains** is enabled on the form.
2. Requests fired from Node.js inside a Server Action omit browser `Origin` headers by default, which returns **HTTP `403 domain_not_allowed`**.
3. Server Actions only work cleanly when either:
   - Allowed Domains is left empty on that form, OR
   - The Server Action explicitly reads the incoming browser `origin` header via Next.js `headers()` and forwards a matching allowed `Origin` header upstream (and does not trip `curl`/node burst limits).

Because direct browser submission in `"use client"` avoids extra server hops, preserves user IP/Origin headers natively, and handles multipart file uploads cleanly without Next.js Server Action body size caps, prefer `"use client"` components unless the project strictly mandates progressive non-JS Server Action submission.

---

## Environment Variable Setup

Add the public endpoint slug to `.env.local` and Vercel/deployment settings:

```env
NEXT_PUBLIC_VERATEKFORM_ID=your_form_endpoint_id
```

Provide `.env.example` in the repository with placeholder values (`NEXT_PUBLIC_VERATEKFORM_ID=YOUR_FORM_ID`) and never commit real credentials.
