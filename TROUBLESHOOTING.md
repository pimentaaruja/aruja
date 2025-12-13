# Troubleshooting

## CORS errors

Symptoms:

- Requests fail in browser console with CORS-related errors.

Fixes:

- Ensure backend sends appropriate CORS headers for your frontend domain.
- Prefer a same-origin setup in production (proxy `/api` through the same domain) when possible.

## Redis connection issues (backend)

Symptoms:

- Backend logs mention failing to connect to Redis.

Fixes:

- Verify `REDIS_URL` is set and reachable from your deploy provider.
- For Upstash, ensure IP allow-lists (if enabled) include your provider.

## API rate limits

Symptoms:

- Backend returns `429`.

Fixes:

- Add caching at the backend (Redis) and tune TTLs.
- Add exponential backoff/retry for upstream calls.
- Use multiple upstream sources with deduplication when possible.

## Proxy configuration

In dev, Vite proxies `/api` to `http://localhost:3001` (see `vite.config.ts`).

If your backend runs elsewhere, either:

- set `VITE_BACKEND_URL`, or
- update the proxy target.

## Debug mode

Backend:

- `LOG_LEVEL=debug`

Frontend:

- Use browser devtools and the Application tab (service worker + cache storage)
