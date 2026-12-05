const form = document.querySelector('#quote-form');
const statusEl = document.querySelector('#quote-status');

if (form && statusEl) {
  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!submitBtn || submitBtn.disabled) return;

    const endpoint =
      form.dataset.veratekEndpoint || form.getAttribute('action') || '';
    if (!endpoint || endpoint.includes('YOUR_FORM_ID')) {
      statusEl.className = 'status is-error';
      statusEl.textContent =
        'Configure your VeratekForm endpoint ID before submitting.';
      return;
    }

    // Read FormData synchronously before disabling any controls
    const formData = new FormData(form);
    const originalLabel = submitBtn.textContent;

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending quote request...';
    statusEl.className = 'status';
    statusEl.textContent = '';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
        },
        body: formData,
      });

      const payload = await response.json().catch(() => ({}));

      if (response.ok && payload.success) {
        statusEl.className = 'status is-success';
        statusEl.textContent =
          'Thank you! Your quote request has been received.';
        form.reset();
        return;
      }

      statusEl.className = 'status is-error';
      statusEl.textContent = formatVeratekError(response.status, payload);
    } catch {
      statusEl.className = 'status is-error';
      statusEl.textContent =
        'Network error while connecting to VeratekForm. Please retry.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  });
}

function formatVeratekError(status, payload) {
  switch (payload?.error) {
    case 'domain_not_allowed':
      return 'This domain is not authorized in VeratekForm Allowed Domains.';
    case 'work_email_required':
      return 'Please provide a valid non-disposable email address.';
    case 'email_blocked':
      return 'This email address or domain cannot be accepted.';
    case 'spam_detected':
      return 'Submission blocked by automated anti-spam policy.';
    case 'monthly_limit_reached':
      return 'Monthly form quota reached. Please try again later.';
    case 'form_paused':
      return 'This form is temporarily paused by the site owner.';
    default:
      return payload?.message || `Unable to send request (HTTP ${status}).`;
  }
}
