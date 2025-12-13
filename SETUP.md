# Setup

## Prerequisites

- Node.js 20+
- pnpm (recommended) or npm

## Environment variables

Create `.env.local` in the project root:

| Variable | Required | Description | Example |
|---|---:|---|---|
| `VITE_BACKEND_URL` | recommended (prod) | Base URL for the backend API. If omitted, the frontend uses same-origin `/api/*` routes. | `https://aerotrack-backend.render.com` |

### Custom User-Agent (backend)

Some upstream aviation/weather sources require a descriptive User-Agent. If your backend proxies third-party APIs, consider supporting a `USER_AGENT` env var on the backend.

## Redis (backend)

AeroTrack’s backend is expected to use Redis for caching and rate-limit protection.

Options:

- **Local Redis**: install Redis and set `REDIS_URL=redis://localhost:6379`
- **Upstash Redis (free tier)**: create a database and use the provided `REDIS_URL`

## Running the frontend

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000

## Running the backend standalone

If you have the backend in a `backend/` folder:

```bash
cd backend
npm run dev
```

## Testing

```bash
pnpm test
# or
npm test
```
