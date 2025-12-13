# Deployment

This repo contains the **AeroTrack frontend**. The expected production setup is:

- **Frontend**: Vercel (static build + SPA rewrite)
- **Backend**: Render (Node service with Redis)

## Frontend (Vercel)

### 1) Create a Vercel project

- Import the GitHub repo
- Framework preset: **Vite**

### 2) Environment variables

Set:

- `VITE_BACKEND_URL` → your backend base URL (e.g. `https://aerotrack-backend.render.com`)

### 3) Build settings

- Build command: `npm run build` (or `pnpm run build` if you use pnpm)
- Output directory: `dist`

### 4) SPA routing

Ensure requests rewrite to `index.html` (see `vercel.json`).

### 5) Custom domain

- Add domain in Vercel Project Settings → Domains
- Update DNS records per Vercel instructions

## Backend (Render)

> The backend is expected to be deployed separately. This repo includes example files (`render.yaml`, `Procfile`) for a typical setup.

### Required env vars

- `NODE_ENV=production`
- `LOG_LEVEL=info`
- `REDIS_URL` (Render Redis/Upstash)

### Custom domain

- Add domain in Render service settings
- Configure DNS

## CI/CD (GitHub Actions)

- `CI` workflow runs lint, typecheck, and tests on PRs/pushes to `main`.
- `Deploy` workflow builds and (optionally) deploys to Vercel and triggers Render via deploy hook.

Secrets used by deploy workflow:

- `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`
- `VITE_BACKEND_URL`
- `RENDER_DEPLOY_HOOK_URL`
