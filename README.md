# Simant Shrestha — 3D Portfolio & AI Career Platform

A production-ready Next.js App Router platform combining:

1. **Immersive 3D Personal Portfolio** for Simant Shrestha (Three.js / React Three Fiber / Drei, Framer Motion, dark/light theme `"SIMANT — Digital Universe"`).
2. **Simant AI Career Studio** — a free AI-powered CV, Resume, and Cover Letter Builder SaaS with 12 distinct templates, a 10-step guided wizard, 3-panel live A4 editor, English & Nepali (Devanagari) support, real PDF downloads, quality checker, and optional authenticated cloud dashboard.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Optional Environment Variables

- **MongoDB (`MONGODB_URI`)** — enables storing contact inquiries, user accounts, cloud-saved resumes, AI usage logs, and aggregate analytics. Guest resume building works locally even before MongoDB is configured.
- **OpenAI (`OPENAI_API_KEY`)** — enables live AI writing assistance inside `/resume-builder/create`, `/resume-builder/editor`, and `/cover-letter`. Manual editing always remains available.
- **Auth (`AUTH_SECRET`, `ADMIN_EMAIL`)** — enables JWT-based session cookies and `/admin` access for the configured administrator email.

## Key Routes

- `/` — Immersive 3D Personal Portfolio
- `/projects/[slug]` — Individual Project Case Studies (`daisy-hubb`, `us-garment-industry`, `kds-readymade-udhyog`)
- `/resume-builder` — Simant AI Career Studio Landing Page
- `/resume-builder/create` — 10-Step Resume Creation Wizard
- `/resume-builder/templates` — 12 Premium Resume Templates Gallery
- `/resume-builder/editor` — 3-Panel Live A4 Resume Editor + AI Assistant + PDF Export
- `/cover-letter` — AI Cover Letter Generator + PDF Export
- `/resume-checker` — Estimated Resume Quality Checker
- `/dashboard` — Optional Authenticated User Dashboard
- `/admin` — Role-Protected Admin Dashboard
- `/privacy-policy` & `/terms` — Legal Pages

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete Ubuntu VPS, MongoDB, PM2, Nginx, Cloudflare DNS, SSL, and backup guide.
