# VeratekForm AI Skill (v1.0)

Official **Agent Skill** teaching AI coding assistants and LLMs how to integrate, validate, secure, and troubleshoot production web forms backed by **[VeratekForm](https://veratekform.com)** without custom backend code or SMTP setup.

Built according to the open **Agent Skills** specification (`SKILL.md` + progressive-disclosure `references/` + runnable `examples/`) for seamless compatibility across modern AI coding agents and developer workflows.

---

## Why Use This Skill

Without a dedicated technical specification, AI models frequently hallucinate unsupported endpoint formats, expose backend keys in client code, omit honeypot attributes, misconfigure CORS `Origin` rules in Next.js Server Actions, or invent nonexistent webhooks and storage limits.

Installing `veratekform-skill` equips your AI assistant with VeratekForm's **exact v1.0 API contracts**:
- Canonical `POST https://veratekform.com/f/{form_id}` ingestion behavior
- Exact JSON, `FormData`, `multipart/form-data`, and `application/x-www-form-urlencoded` rules
- `_gotcha` honeypot anti-spam setup and 9-layer Edge Spam Shield behavior (without visual CAPTCHAs)
- Work-email validation (`require_work_email`), custom blocklists, and quota-safe `422`/`429` error handling
- Pro (`1 GB`) and Enterprise (`100 GB`) file upload constraints, magic-byte validation, and SVG sanitization
- Framework-specific playbooks for **HTML5**, **Vanilla JavaScript**, **React**, **Next.js App Router**, **Astro**, and **Angular**
- Safe modification rules for wiring VeratekForm into existing sites without breaking unrelated UI styling or logic

---

## Compatible AI Platforms & IDEs

- **Antigravity IDE / CLI**: Copy or clone into `.agents/skills/veratekform/` (workspace) or `~/.agents/skills/veratekform/` (global).
- **Claude Code / Claude Desktop**: Copy into `.claude/skills/veratekform/` (project) or `~/.claude/skills/veratekform/` (global), or zip `veratekform-skill/` for Claude Skills upload.
- **OpenAI Codex CLI / Cursor / Windsurf**: Copy into `.agents/skills/veratekform/` or `.cursor/skills/veratekform/` (or attach `SKILL.md` in project rules).
- **ChatGPT & Google Gemini**: Upload `SKILL.md` together with the relevant `references/*.md` files into a Custom GPT, Project, or Gem knowledge base.

---

## Quick Installation

### Option 1: Project-Level Installation (Recommended for Teams)

Clone or copy `veratekform-skill/` into your web project's `.agents/skills/veratekform/` directory:

```bash
git clone https://github.com/verateksoft/veratekform-skill.git .agents/skills/veratekform
```

*(If publishing under a different organization slug, update the repository URL accordingly.)*

For Claude Code specifically, you can mirror or symlink into `.claude/skills/veratekform`:

```bash
mkdir -p .claude/skills
ln -s ../../.agents/skills/veratekform .claude/skills/veratekform
```

### Option 2: Global Personal Installation

```bash
git clone https://github.com/verateksoft/veratekform-skill.git ~/.agents/skills/veratekform
```

---

## Example Prompts You Can Use

Once installed, ask your AI assistant directly:

- *"Connect our landing page contact section to VeratekForm using my endpoint ID `contact-main` without changing our existing Tailwind styling."*
- *"Add a VeratekForm quote request form in Next.js App Router with inline error handling for disposable emails and monthly quota limits."*
- *"Build a zero-JS Astro contact page with VeratekForm `_gotcha` spam protection and a custom `/thank-you` redirect."*
- *"Add PDF resume uploads (max 10 MB) to our React careers form using VeratekForm Pro `FormData` upload rules."*
- *"Debug why my VeratekForm form returns HTTP 403 `domain_not_allowed` on `localhost:5173`."*

---

## Repository Structure

```text
veratekform-skill/
├── SKILL.md                      # Core Agent Skill entrypoint & 9-step agent workflow
├── README.md                     # Documentation & multi-platform installation guide
├── LICENSE                       # MIT License
├── references/                   # Modular progressive-disclosure technical guides
│   ├── getting-started.md        # Lifecycle, EU hosting & VeratekForm v1.0 plan quotas
│   ├── endpoints.md              # Canonical URL format, body types & reserved fields
│   ├── api-reference.md          # Request/response JSON contracts, CORS rules & cURL
│   ├── html-forms.md             # Zero-JS HTML5 integration & existing-site rules
│   ├── javascript.md             # Vanilla JS Fetch API, FormData & status mapping
│   ├── react.md                  # React 18+ async state & accessible patterns
│   ├── nextjs.md                 # Next.js App Router Client Components & Server Action caveat
│   ├── astro.md                  # Static .astro forms & React client:load islands
│   ├── angular.md                # Angular standalone Reactive Forms & HttpClient
│   ├── validation.md             # HTML5 constraints, work email & blocklist checks
│   ├── file-uploads.md           # Plan limits (1 GB / 100 GB), formats, SVG sanitizer
│   ├── spam-protection.md        # Invisible _gotcha honeypot & 9-layer Edge Spam Shield
│   ├── integrations.md           # Email, Real-Time Webhooks, Discord & Google Sheets
│   ├── error-handling.md         # Exact HTTP status codes & JSON error mapping
│   └── troubleshooting.md        # Diagnostics for CORS, missing fields, uploads & alerts
└── examples/                     # Production-ready starter implementations
    ├── html-contact/             # Zero-JS static HTML5 contact form
    ├── js-quote-request/         # Vanilla JS quote request form with Fetch + error mapping
    ├── react-contact/            # Accessible React ContactForm component
    ├── nextjs-app-router/        # Next.js "use client" form + SSR page + .env.example
    ├── astro-contact/            # Zero-JS static Astro page
    └── angular-booking/          # Angular standalone consultation booking Reactive Form
```

---

## VeratekForm v1.0 Compatibility & Scope

This skill strictly documents **VeratekForm v1.0** features verified against production behavior:
- **Plans**: Starter Free (`50/mo + 5 grace`, `1` form, `0 B` attachments), Pro (`1,000/mo + 50 grace`, unlimited forms, `1 GB` attachments), Enterprise/Agency (`Unlimited fair use`, `100 GB` attachments, multi-client workspaces, custom SMTP).
- **Active Integrations**: Email notifications, Real-Time Webhooks (`webhook`), Discord Rich Embeds (`discord`), Google Sheets (`googlesheets` Apps Script URL).
- **Security Guarantee**: Contains **zero** private keys, database secrets, or credentials. Public examples use explicit placeholder IDs (`YOUR_FORM_ID`).

---

## Maintaining This Skill

When VeratekForm introduces new capabilities in future releases:
1. Verify actual server request/response behavior, error codes, and plan quotas against VeratekForm's backend & UI before updating any markdown file.
2. Keep `SKILL.md` concise (`<= 300` lines) as the operational index; place detailed contracts inside `references/*.md`.
3. Syntax-check every example under `examples/` and validate all internal markdown links before tagging a release.

---

## About VeratekForm

VeratekForm is developed and operated by **VeratekSoft UG (haftungsbeschrankt)**, Viersen, Germany, with GDPR-compliant EU hosting in Frankfurt am Main.
- Website: [https://veratekform.com](https://veratekform.com)
- Dashboard: [https://app.veratekform.com](https://app.veratekform.com)
- Contact: `info@veratekform.com`
- License: [MIT](LICENSE)
