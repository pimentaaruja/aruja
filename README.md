# AeroTrack Backend API

A modern Node.js/Express backend server for aggregating aviation data from multiple sources with intelligent caching, rate limiting, and graceful fallbacks.

## Features

- **Express.js Server** with modern middleware stack
- **Security**: Helmet.js for security headers, CORS support
- **Performance**: Compression, Redis caching (up to 1 hour), in-memory airport cache
- **Rate Limiting**: IP-based rate limiting (configurable, default 1 request/30s)
- **Weather APIs**: NOAA METAR/TAF, NWS forecasts, Bright Sky weather data
- **Flight Tracking**: OpenSky, ADSB.lol, ADS-B Exchange aggregation
- **Airport Data**: OurAirports dataset with search and geolocation
- **Error Handling**: Robust error handling with informative status codes
- **Logging**: Pino logger with structured logging and HTTP request logging
- **Redis Integration**: Caching with graceful fallback when unavailable

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js 4.x
- **Caching**: Redis 4.x
- **Logging**: Pino
- **HTTP Client**: Axios
- **Security**: Helmet, CORS, Rate Limit

## Project Structure

```
src/
├── config/          # Configuration management
├── logger/          # Logging setup
├── middleware/      # Express middleware (rate limiting, error handling)
├── redis/           # Redis client and caching utilities
├── routes/          # API route handlers
├── services/        # Business logic services
├── types/           # TypeScript type definitions
├── utils/           # Utility functions (METAR/TAF parsing)
└── index.ts         # Server entry point
```

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file based on `.env.example`:

```env
NODE_ENV=development
PORT=3000
LOG_LEVEL=info

# Redis Configuration
REDIS_URL=redis://localhost:6379
REDIS_ENABLED=true
CACHE_TTL=3600

# Rate Limiting (30 seconds, 1 request per IP)
RATE_LIMIT_WINDOW_MS=30000
RATE_LIMIT_MAX_REQUESTS=1

# Upstream API Timeouts
API_TIMEOUT=10000

# Custom User-Agent
USER_AGENT=AeroTrack/1.0 (https://aerotrack.io)

# Optional API Keys
OPENSKY_USERNAME=
OPENSKY_PASSWORD=
AVWX_API_KEY=
BRIGHT_SKY_API_KEY=
```

## Development

Start the development server with hot-reload:

```bash
npm run dev
```

## Building

Compile TypeScript to JavaScript:

```bash
npm run build
```

## Production

Start the production server:

```bash
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Server health status

### Weather
- `GET /weather/:icao` - Get all weather data (METAR, TAF, forecast)
  - Query params: `lat`, `lon` (optional, for forecast)
- `GET /weather/metar/:icao` - Get METAR only
- `GET /weather/taf/:icao` - Get TAF only

### Flights
- `GET /flights/bbox?latMin=X&latMax=Y&lonMin=Z&lonMax=W` - Get flights in bounding box
  - Query param: `sources` (comma-separated: opensky, adsb-lol, adsb-exchange)
- `GET /flights/callsign/:callsign` - Get flights by callsign

### Airports
- `GET /airports/search?q=query` - Search airports by code or name
- `GET /airports/:code` - Get airport details by ICAO/IATA code
- `GET /airports/nearby?lat=X&lon=Y&radius=50` - Get nearby airports

## Response Format

All successful responses follow this format:

```json
{
  "success": true,
  "data": {},
  "timestamp": "2024-01-01T00:00:00Z",
  "source": "NOAA/OpenSky/...",
  "cached": false
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": {}
  },
  "timestamp": "2024-01-01T00:00:00Z"
}
```

## Rate Limiting

By default, the API applies a global rate limit of 1 request per 30 seconds per IP address.
Additional route-specific limits:
- Weather: 10 requests/minute
- Flights: 10 requests/minute
- Airports: 30 requests/minute

## Caching Strategy

- **METAR**: Cached for 30 minutes in Redis
- **TAF**: Cached for 1 hour in Redis
- **Forecasts**: Cached for 30 minutes in Redis
- **Flights**: Cached for 1 minute in Redis
- **Airports**: Cached for 24 hours in Redis (with in-memory backup)

If Redis is unavailable, the API continues to function with graceful fallbacks.

## Error Handling

The API provides comprehensive error handling with informative status codes:
- `400` - Bad Request (invalid parameters)
- `404` - Not Found (no data available)
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error
- `503` - Service Unavailable (upstream API failure)

## Logging

Structured logging using Pino with colored pretty-printing in development:

```
[TIMESTAMP] [LEVEL] [CONTEXT] Message
```

All requests are logged with method, URL, status code, and response time.

## Testing

Run the test suite:

```bash
npm test
```

## Deployment

1. Install dependencies: `npm install`
2. Build: `npm run build`
3. Set environment variables
4. Run: `npm start`

For Docker deployment, create a `Dockerfile`:

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3000
CMD ["npm", "start"]
```

## Architecture

### Middleware Stack

1. **Helmet** - Security headers
2. **CORS** - Cross-origin resource sharing
3. **Compression** - Gzip compression
4. **HTTP Logger** - Request/response logging
5. **JSON Parser** - Request body parsing
6. **Rate Limiter** - IP-based rate limiting
7. **Request ID** - Request tracking

### Service Layer

- **WeatherService** - METAR, TAF, forecast aggregation
- **FlightsService** - Flight data from multiple ADS-B sources
- **AirportService** - Airport data caching and search
- **HttpClient** - Unified HTTP client with error handling

### Data Sources

- **NOAA**: METAR and TAF data
- **Bright Sky**: Weather forecasts
- **OpenSky Network**: Flight data
- **ADSB.lol**: Community ADS-B data
- **ADS-B Exchange**: Comprehensive ADS-B data
- **OurAirports**: Airport information

## Graceful Degradation

The API is designed to gracefully handle upstream failures:
- Redis unavailable → In-memory caching
- OpenSky down → Falls back to ADSB.lol and ADS-B Exchange
- Forecast service down → Returns METAR/TAF only
- Airport data outdated → Uses cached data

## Security Considerations

- Helmet.js protects against common vulnerabilities
- CORS is configurable for specific origins
- Rate limiting prevents abuse
- Request validation on all inputs
- Secure headers (X-Content-Type-Options, X-Frame-Options, etc.)

## Performance Optimization

- Response compression (gzip)
- Intelligent caching with configurable TTL
- Connection pooling for Redis
- Async/await for non-blocking operations
- Structured logging without blocking

## Contributing

1. Create a feature branch
2. Follow the existing code style (Prettier formatting)
3. Add tests for new features
4. Submit a pull request

## License

MIT

## Support

For issues, questions, or contributions, please refer to the project repository.
