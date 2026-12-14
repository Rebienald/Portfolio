# Rebienald Khei Carpio — Portfolio

Personal portfolio and interactive résumé for **Rebienald Khei Carpio** (Reb.Dev), a full-stack web & mobile developer from Bacoor, Cavite, Philippines.

**Live:** https://www.rebienald.me

The site is a hand-built, dependency-light static front end with a small serverless backend. It doubles as a showcase of projects, a CV, and a live demo of an AI assistant that knows the portfolio inside and out.

---

## Features

- **Portfolio & résumé** — about, live GitHub activity, projects, expertise, education timeline, certifications, and a guestbook.
- **AI assistant (RAG)** — floating chat widget and a dedicated `/ai.html` page. Answers questions about Rebienald's projects, experience, and contact info using retrieval-augmented generation.
- **Multi-LLM failover** — tries Groq models first, then Google Gemini models, falling back gracefully on rate limits or errors.
- **Persistent "general brain"** — selected Q&A pairs are stored in Supabase so the assistant can recall prior context.
- **Guestbook** — ratings, messages, and likes backed by Supabase (`comments` table), validated and sanitized server-side.
- **Contact form** — delivers messages by email through Resend with per-IP rate limiting.
- **CV download alerts** — notifies the owner when the CV is downloaded (batched, rate-limited, fire-and-forget).
- **Live GitHub panel** — repositories, commits, contributions heatmap, and latest commit. The page calls `/api/github` first (5-minute server cache, stale responses kept on failure) and falls back to GitHub directly. The browser cache lasts 1 hour.
- **Dark techno aesthetic** — animated backgrounds, sound effects, theme handling, and reduced-motion support.
- **SEO ready** — JSON-LD `Person` schema, Open Graph/Twitter tags, canonical URLs, `robots.txt`, and `sitemap.xml`.

---

## Tech stack

| Layer | Technology |
| --- | --- |
| Front end | HTML5, CSS3, vanilla JavaScript |
| Backend | Vercel serverless functions (`api/`) |
| AI | Groq + Google Gemini (OpenAI-compatible chat completions) |
| Data | Supabase (REST) |
| Email | Resend |
| Hosting | Vercel |
| Fonts / icons | Google Fonts, Font Awesome, Devicon |

No front-end framework or build step — the HTML/CSS/JS is served as-is.

---

## Project structure

```
.
├── index.html              # Main portfolio page
├── ai.html                 # Dedicated AI assistant page
├── contacts/
│   └── contact.html        # Contact page
├── index/                  # Styles + scripts for the main page
│   ├── css/                # Feature stylesheets (loaded in order, no build)
│   ├── theme.css
│   ├── github.js           # Live GitHub stats
│   ├── nav.js, reveal.js, projects.js, guestbook.js, …
│   ├── cv-track.js         # CV download tracking
│   └── backgrounds.js
├── contacts/               # Contact page styles + logic
├── chatbot/                # Chat widget (UI + client logic)
├── api/                    # Serverless endpoints
│   ├── chat.js
│   ├── contact.js
│   ├── cv-download.js
│   ├── github.js             # GitHub stats proxy
│   └── guestbook.js
├── shared_rag.js           # RAG retrieval, LLM orchestration, memory
├── sitemap.xml
├── robots.txt
├── vercel.json
└── .env.example
```

---

## Getting started

### Prerequisites

- Node.js 18+
- A `.env` file with the API keys you want to use (all features degrade gracefully without them)

### Setup

```bash
git clone git@github.com:Rebienald/Portfolio.git
cd Portfolio
cp .env.example .env
# edit .env with your keys
```

### Run locally

```bash
npm run dev
```

That runs `vercel dev`, which serves the static site and the real handlers in `api/` (including `/api/github`). Install the [Vercel CLI](https://vercel.com/docs/cli) first if `vercel` is not on your PATH.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Send contact messages and CV download alerts |
| `CONTACT_EMAIL` | Inbox that receives contact/CV notifications |
| `RESEND_FROM` | Verified sender for outgoing email |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL (RAG store, guestbook, memory) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable/anon key |
| `GROQ_API_KEY` | Primary LLM provider |
| `GEMINI_API_KEY` | Fallback LLM provider |
| `GITHUB_TOKEN` or `GH_TOKEN` | Optional GitHub API auth for `/api/github` |
| `ALLOWED_ORIGINS` | Extra browser origins allowed to call the write APIs, comma-separated |
| `CV_FILENAME` | CV file name used in download alerts |
| `GROQ_MODELS` / `GEMINI_MODELS` | Comma-separated model fallback lists |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used for guestbook likes after RLS |

Every name is listed in `.env.example` (names only). Do not commit `.env`.

---

## API endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/github` | GitHub user, commit count, and contribution heatmap for `rebienalddev` |
| `POST` | `/api/chat` | RAG chat: accepts `{ message, history, session_id }` |
| `POST` | `/api/contact` | Contact form submission (email via Resend) |
| `GET` / `POST` | `/api/guestbook` | Read or create guestbook entries; also handles likes |
| `POST` | `/api/cv-download` | Fire-and-forget CV download notification |

---

## Deployment

The site is deployed to **Vercel** using `vercel.json`:

- `cleanUrls` is enabled.
- `api/chat.js` runs with a 30s max duration.
- PDFs are served with `X-Robots-Tag: noindex, nofollow`.
- `/api/*` responses are excluded from indexing.

Render config (`Procfile`, `render.yaml`) and the old `server.js` dev server are not part of this deployment. `server.js` reimplemented guestbook and chat, embedded a Supabase key, and could write to the live database, so local development uses `vercel dev` and the handlers in `api/` instead.

---

## SEO & metadata

- Canonical URL: `https://www.rebienald.me/`
- `sitemap.xml` lists the home page and contact page.
- `robots.txt` disallows the CV PDF and `/api/` routes.
- Structured data declares the site as a `schema.org/Person` with GitHub and LinkedIn profiles.

---

## Contributing

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `ci:`, `docs:`). See [CONTRIBUTING.md](CONTRIBUTING.md).

```bash
npm test
```

## Contact

- **Email:** rebkheicarpio@gmail.com
- **GitHub:** https://github.com/rebienalddev
- **LinkedIn:** https://www.linkedin.com/in/rebienald-khei-carpio-229208416/
- **Portfolio:** https://www.rebienald.me

---

© Rebienald Khei Carpio. All rights reserved.
