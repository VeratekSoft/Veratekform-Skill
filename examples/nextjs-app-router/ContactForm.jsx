"use client";

import { useState } from 'react';

function mapVeratekError(status, payload) {
  switch (payload?.error) {
    case 'domain_not_allowed':
      return 'Origin not allowed. Add localhost:3000 or your production domain in VeratekForm Settings.';
    case 'work_email_required':
      return 'Please enter a permanent or business email address instead of a disposable domain.';
    case 'email_blocked':
      return 'This email address or domain has been blocked by the form administrator.';
    case 'spam_detected':
      return 'Submission rejected by automated anti-spam protection.';
    case 'monthly_limit_reached':
      return 'Monthly submission limit reached for this VeratekForm account.';
    default:
      return payload?.message || `Failed to submit form (HTTP ${status}).`;
  }
}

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
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));

      if (response.ok && payload.success) {
        setSucceeded(true);
        form.reset();
        return;
      }

      setErrorMessage(mapVeratekError(response.status, payload));
    } catch {
      setErrorMessage('Network error while contacting VeratekForm. Please retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (succeeded) {
    return (
      <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center text-emerald-900">
        <h2 className="text-lg font-bold">Thank you for contacting us</h2>
        <p className="mt-1 text-sm">Your submission has been recorded and we will follow up soon.</p>
        <button
          type="button"
          onClick={() => setSucceeded(false)}
          className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="_gotcha"
        style={{ display: 'none' }}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div>
        <label htmlFor="next-name" className="block text-sm font-semibold text-slate-800">
          Full Name
        </label>
        <input
          id="next-name"
          name="name"
          type="text"
          required
          minLength={2}
          autoComplete="name"
          disabled={submitting}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="next-email" className="block text-sm font-semibold text-slate-800">
          Email Address
        </label>
        <input
          id="next-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={submitting}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="next-message" className="block text-sm font-semibold text-slate-800">
          Message
        </label>
        <textarea
          id="next-message"
          name="message"
          rows={4}
          required
          minLength={10}
          disabled={submitting}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
        />
      </div>

      {errorMessage && (
        <p role="alert" className="text-sm font-semibold text-rose-600">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-indigo-600 px-5 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
      >
        {submitting ? 'Submitting...' : 'Submit'}
      </button>
    </form>
  );
}
