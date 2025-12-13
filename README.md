# AeroTrack

AeroTrack is a modern aviation dashboard that combines **airport weather (METAR/TAF)** with **nearby flight tracking** in a single, offline-capable PWA.

Inspired by the usability of **FlightRadar24** and the weather focus of **AeroWeather**, AeroTrack is designed for quick situational awareness around an airport.

## Features

- **Airport Search**: ICAO lookup with autocomplete + geolocation (nearest airport)
- **Weather**: Current conditions from METAR/TAF with wind, visibility, altimeter, and alerts
- **Flights**: Nearby flights with sorting/filtering + quick details
- **Combined View**: Weather and flights side-by-side
- **Offline-first PWA**: Service worker caching + offline page + install prompt
- **Accessible UI**: ARIA labels, keyboard navigation, focus states

## Screenshots

Add screenshots/GIFs here:

- `docs/screenshots/home.png`
- `docs/screenshots/combined.gif`

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Axios
- PWA: `vite-plugin-pwa` + Workbox
- Testing: Jest + React Testing Library

## Quick Start

### 1) Install

```bash
# using pnpm
pnpm install

# or npm
npm install
```

### 2) Configure environment

Create a `.env.local` file:

```bash
VITE_BACKEND_URL=https://aerotrack-backend.render.com
```

If unset, the frontend will call `/api/*` on the same origin (useful behind a reverse proxy).

### 3) Run dev server

```bash
pnpm dev
# or
npm run dev
```

Open http://localhost:3000

### 4) Run tests

```bash
pnpm test
# or
npm test
```

### 5) Build

```bash
pnpm build
# or
npm run build
```

## API Expectations

The frontend expects the following routes (see [API_DOCS.md](./API_DOCS.md)):

- `GET /api/weather/{icao}`
- `GET /api/flights/{lat}/{lon}?radius={km}`
- `GET /api/airport/{icao}`
- `GET /api/airports/search?q={query}`
- `GET /api/airport/nearest?latitude={lat}&longitude={lon}`

## Documentation

- [SETUP.md](./SETUP.md)
- [DEPLOYMENT.md](./DEPLOYMENT.md)
- [API_DOCS.md](./API_DOCS.md)
- [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

## License

MIT. See [LICENSE](./LICENSE).

## Contributing

See [CONTRIBUTORS.md](./CONTRIBUTORS.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
