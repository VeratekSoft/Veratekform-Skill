import { useState } from 'react';

const DEFAULT_FORM_ID = 'YOUR_FORM_ID';

function mapVeratekError(status, payload) {
  switch (payload?.error) {
    case 'domain_not_allowed':
      return 'Origin blocked: add this domain under Allowed Domains in VeratekForm.';
    case 'work_email_required':
      return 'Temporary or disposable email addresses are not accepted.';
    case 'email_blocked':
      return 'This email domain or address has been blocked.';
    case 'spam_detected':
      return 'Submission blocked by automated anti-spam filter.';
    case 'monthly_limit_reached':
      return 'Monthly submission limit reached for this form.';
    case 'plan_upgrade_required':
      return 'File uploads require a Pro (1 GB) or Enterprise (100 GB) plan.';
    case 'file_too_large':
    case 'too_many_files':
    case 'blocked_file_type':
    case 'unsupported_file_type':
    case 'invalid_file_signature':
    case 'invalid_svg_file':
    case 'storage_quota_exceeded':
      return payload.message || 'Uploaded file rejected by security rules.';
    default:
      return payload?.message || `Submission failed (HTTP ${status}).`;
  }
}

export default function ContactForm({ formId = DEFAULT_FORM_ID }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status === 'loading') return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    setStatus('loading');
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
        setStatus('success');
        form.reset();
        return;
      }

      setStatus('error');
      setErrorMessage(mapVeratekError(response.status, payload));
    } catch {
      setStatus('error');
      setErrorMessage('Network connection error. Please try again.');
    }
  };

  if (status === 'success') {
    return (
      <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900">
        <h3 className="text-lg font-bold">Thank you for your message</h3>
        <p className="mt-1 text-sm">We received your inquiry and will reply shortly.</p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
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
        <label htmlFor="react-name" className="block text-sm font-semibold">
          Full Name
        </label>
        <input
          id="react-name"
          type="text"
          name="name"
          required
          minLength={2}
          autoComplete="name"
          disabled={status === 'loading'}
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="react-email" className="block text-sm font-semibold">
          Email Address
        </label>
        <input
          id="react-email"
          type="email"
          name="email"
          required
          autoComplete="email"
          disabled={status === 'loading'}
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </div>

      <div>
        <label htmlFor="react-message" className="block text-sm font-semibold">
          Message
        </label>
        <textarea
          id="react-message"
          name="message"
          rows={4}
          required
          minLength={10}
          disabled={status === 'loading'}
          className="mt-1 w-full rounded-lg border px-3 py-2"
        />
      </div>

      {status === 'error' && (
        <p role="alert" className="text-sm font-medium text-rose-600">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'loading'}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
      >
        {status === 'loading' ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}
