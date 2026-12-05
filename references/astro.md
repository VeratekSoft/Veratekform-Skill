# Astro Integration Guide

Astro works naturally with VeratekForm using two patterns: **Zero-JS Static Forms** in `.astro` templates and **Interactive Islands** (`client:load`) when inline async feedback is needed.

---

## Option 1: Zero-JS Static Form (`.astro`)

Best for marketing sites, portfolios, documentation, and landing pages prioritizing maximum Lighthouse performance:

```astro
---
const formId = import.meta.env.PUBLIC_VERATEKFORM_ID || 'YOUR_FORM_ID';
const endpointUrl = `https://veratekform.com/f/${formId}`;
const redirectUrl = 'https://yourdomain.com/thank-you';
---

<form action={endpointUrl} method="POST" class="contact-form">
  <input type="hidden" name="_redirect" value={redirectUrl} />
  <input
    type="text"
    name="_gotcha"
    style="display:none"
    tabindex="-1"
    autocomplete="off"
    aria-hidden="true"
  />

  <label for="astro-name">Full Name</label>
  <input id="astro-name" type="text" name="name" required autocomplete="name" />

  <label for="astro-email">Email Address</label>
  <input id="astro-email" type="email" name="email" required autocomplete="email" />

  <label for="astro-message">Message</label>
  <textarea id="astro-message" name="message" rows="5" required></textarea>

  <button type="submit">Send Message</button>
</form>
```

---

## Option 2: Interactive React Island in Astro

When the visitor should remain on the page with inline loading, validation errors, or toast feedback:

1. Install Astro React integration if missing: `npx astro add react`
2. Build a React form component (see [react.md](react.md)) using `import.meta.env.PUBLIC_VERATEKFORM_ID`.
3. Mount it inside `.astro` with selective hydration:

```astro
---
import ContactForm from '../components/ContactForm.jsx';
---

<section>
  <h1>Contact Our Team</h1>
  <ContactForm client:load />
</section>
```

---

## Astro Environment & CORS Checklist

- **Environment variables**: Variables rendered only inside `.astro` frontmatter at build time can omit `PUBLIC_`, whereas interactive client islands (`client:load`, `client:visible`) require the `PUBLIC_` prefix (`PUBLIC_VERATEKFORM_ID`).
- **Allowed Domains (CORS)**: Astro dev server runs by default on `http://localhost:4321`. Add `localhost:4321` to VeratekForm's Allowed Domains while testing locally, alongside your production apex and `www` hostnames.
- **File Uploads**: Add `enctype="multipart/form-data"` on static `.astro` forms accepting files (Pro / Enterprise accounts only).
