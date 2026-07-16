# Versa — AI Music MVP

A minimal, functional Next.js prototype: the user describes a song, we generate it via the
Suno API (sunoapi.org), and they play/download the result. **No database** — results are
fetched by polling. The API key stays **server-side only**.

## Architecture (frontend + a thin server proxy)

```
Browser (app/page.tsx)
   │  POST /api/generate  { prompt, instrumental, model }
   ▼
Next.js route handler (app/api/generate/route.ts)   ← holds SUNO_API_KEY (server-only)
   │  POST https://api.sunoapi.org/api/v1/generate  → { taskId }
   ▼
Browser polls  GET /api/status?taskId=…
   ▼
Next.js route handler (app/api/status/route.ts)
   │  GET https://api.sunoapi.org/api/v1/generate/record-info?taskId=…
   ▼
When status = SUCCESS → tracks (audioUrl, imageUrl, title) → play / download
```

The Suno key is **never** exposed to the browser (no `NEXT_PUBLIC_` prefix). All calls to
sunoapi.org go through the two server route handlers.

## Run locally

```bash
npm install
# .env already contains SUNO_API_KEY (gitignored)
npm run dev
# open http://localhost:3000
```

## Environment variables

| Name | Where | Notes |
|------|-------|-------|
| `SUNO_API_KEY` | `.env` locally + **Netlify** | Server-side only. Required. |
| `SUNO_CALLBACK_URL` | optional | Placeholder; polling is used, so it need not be reachable. |

`.env` is gitignored so the key is **not** committed.

## Push to GitHub

```bash
git init            # (already done if this repo has commits)
git add .
git commit -m "Versa music MVP"
git branch -M main
git remote add origin https://github.com/<you>/<repo>.git
git push -u origin main
```

## Deploy to Netlify

1. In Netlify: **Add new site → Import from Git** → pick this repo.
2. Build settings are auto-detected from `netlify.toml` (build `npm run build`, Next.js plugin).
3. **⚠️ Set the environment variable** (the key is NOT in the repo):
   **Site settings → Environment variables → Add** `SUNO_API_KEY` = your key.
4. Deploy. Trigger a redeploy after adding the variable if needed.

> Note: sunoapi.org is an **unofficial** Suno API wrapper. Fine for a prototype; keep the key
> private, and revisit the provider before any real launch (see `research/viability-analysis.md`).
