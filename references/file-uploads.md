# File Uploads, Quotas & Storage Security (v1.0)

VeratekForm validates uploaded attachments server-side, checks binary file signatures (magic bytes), sanitizes SVGs against XSS, and stores accepted files in encrypted private EU storage (`form-attachments`).

---

## Plan Storage Entitlements

| Plan Tier | Total Account Storage | Attachment Support |
| :--- | :--- | :--- |
| **Starter (Free)** | `0 B` | **Not supported** -> HTTP `403` (`plan_upgrade_required`) |
| **Pro** | `1 GB` (`1,073,741,824` bytes) | Supported |
| **Enterprise / Agency** | `100 GB` (`107,374,182,400` bytes) | Supported |

Always verify the target VeratekForm account is on **Pro** or **Enterprise** before adding `<input type="file">` fields to a form.

---

## Per-Form Upload Limits & Permitted File Formats

Configurable under **Form Details -> Builder & Files**:

- **Max files per submission**: `1-20` files (server default: `10`). Exceeding this returns HTTP `400` (`too_many_files`).
- **Max size per individual file**: `1-25 MB` (server default: `25 MB` = `26,214,400` bytes). Exceeding this returns HTTP `413` (`file_too_large`). Empty 0-byte files return HTTP `400` (`empty_file`).

### Permitted Categories & Extensions

| Category | Extensions | Verified MIME Types |
| :--- | :--- | :--- |
| `image` | `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif` | `image/png`, `image/jpeg`, `image/webp`, `image/gif` |
| `svg` | `.svg` | `image/svg+xml` (strictly sanitized server-side) |
| `pdf` | `.pdf` | `application/pdf` (`%PDF-` signature required) |
| `document` | `.txt`, `.csv`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.json` | Plain text/CSV/JSON + OLE2/OOXML signatures |
| `archive` | `.zip` | `application/zip`, `application/x-zip-compressed` |

### Security Enforcement Rules
- **Blocked Executables & Scripts** (`415 blocked_file_type`): `.exe`, `.msi`, `.bat`, `.cmd`, `.sh`, `.bash`, `.zsh`, `.ps1`, `.vbs`, `.js`, `.mjs`, `.jsx`, `.ts`, `.tsx`, `.php`, `.py`, `.rb`, `.jar`, `.dll`, `.so`, `.dylib`, `.html`, `.htm`, `.xhtml`, `.svg` with executable tags, `.dmg`, `.app`, `.pkg`, etc.
- **Magic-Byte Signature Check** (`415 invalid_file_signature`): Verifies binary file headers (and rejects Windows PE/MZ, ELF, and Mach-O executables even if renamed to `.png` or `.pdf`). Rejects binary blobs masquerading as `.txt`/`.csv`/`.json`.
- **SVG XSS Sanitizer** (`415 invalid_svg_file`): Strips `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`, event handlers (`on*`), dangerous `href`/`javascript:` URIs, and rejects HTML disguised as SVG.

---

## Correct Client Setup for File Uploads

### Option A: Native HTML5 Form
Include `enctype="multipart/form-data"` on `<form method="POST">`:

```html
<form
  action="https://veratekform.com/f/YOUR_FORM_ID"
  method="POST"
  enctype="multipart/form-data"
>
  <input type="text" name="_gotcha" style="display:none" tabindex="-1" autocomplete="off" />

  <label for="email">Email Address</label>
  <input id="email" type="email" name="email" required />

  <label for="resume">Attach CV (PDF, max 10 MB)</label>
  <input
    id="resume"
    type="file"
    name="resume"
    accept=".pdf,.doc,.docx"
    required
  />

  <button type="submit">Apply Now</button>
</form>
```

### Option B: JavaScript / React `fetch()` + `FormData`

```javascript
const formData = new FormData(formElement); // automatically includes <input type="file">

const response = await fetch('https://veratekform.com/f/YOUR_FORM_ID', {
  method: 'POST',
  headers: {
    Accept: 'application/json',
    // NEVER set 'Content-Type': 'multipart/form-data' manually here!
  },
  body: formData,
});
```

Setting `Content-Type: multipart/form-data` manually in `fetch()` omits the multipart boundary token and breaks file parsing. Always let the browser generate that header.

---

## Dashboard File Access & Storage Management

Once uploaded, attachments are stored in private `form-attachments` storage and linked to the submission row:
- **Inbox Previews & Signed URLs**: Form owners inspect images, sanitized SVGs, PDFs, TXT, CSV, and JSON inline in **Inbox**, or download files via time-limited (`120s`) signed URLs.
- **Reclaiming Quota**: Deleting an attachment in Inbox or **Files & Storage** (`/files`) removes it from storage and frees account quota. Full account storage returns HTTP `413` (`storage_quota_exceeded`).
