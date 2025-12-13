# AeroTrack Backend

The backend API for AeroTrack, built with Node.js, Express, and TypeScript.

## 🛠️ Tech Stack

- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type safety
- **Helmet** - Security middleware
- **CORS** - Cross-origin resource sharing
- **Zod** - Schema validation
- **Vitest** - Unit testing framework

## 📁 Project Structure

```
backend/
├── src/
│   ├── routes/         # API route definitions
│   ├── controllers/    # Request handlers
│   ├── middleware/     # Custom middleware
│   ├── services/       # Business logic
│   ├── models/         # Data models
│   ├── utils/          # Utility functions
│   ├── types/          # TypeScript type definitions
│   ├── app.ts          # Express app setup
│   └── index.ts        # Application entry point
├── dist/               # Compiled JavaScript (generated)
└── tsconfig.json       # TypeScript configuration
```

## 🚀 Getting Started

### Environment Setup

Copy the example environment file and configure it:

```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
USER_AGENT=AeroTrack-Backend/0.1.0
```

### Development

Start the development server with hot reload:

```bash
pnpm run dev
```

The API will be available at `http://localhost:3000/api`.

### Building

Build the application for production:

```bash
pnpm run build
```

Start the production server:

```bash
pnpm run start
```

### Testing

Run tests:

```bash
pnpm run test
```

Run tests in watch mode:

```bash
pnpm run test:watch
```

## 📡 API Endpoints

### Health Check

**GET** `/api/health`

Check if the server is running and healthy.

**Response:**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2024-01-01T00:00:00.000Z",
    "uptime": 123.456,
    "environment": "development"
  },
  "message": "Server is healthy"
}
```

## 🔧 Configuration

The application uses environment variables for configuration. See `.env.example` for all available options:

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment (development/production/test)
- `HOST` - Server host (default: localhost)
- `API_PREFIX` - API route prefix (default: /api)
- `CORS_ORIGIN` - Allowed CORS origin
- `USER_AGENT` - Custom User-Agent for external API requests
- `LOG_LEVEL` - Logging level (debug/info/warn/error)

## 📦 Path Aliases

The project uses path aliases for cleaner imports:

- `@/` → `src/`
- `@routes/` → `src/routes/`
- `@controllers/` → `src/controllers/`
- `@middleware/` → `src/middleware/`
- `@services/` → `src/services/`
- `@models/` → `src/models/`
- `@utils/` → `src/utils/`
- `@types/` → `src/types/`

## 🛡️ Error Handling

The API uses a consistent error response format:

```json
{
  "success": false,
  "error": "Error type",
  "message": "Detailed error message"
}
```

## 📝 Code Style

- ESLint for linting
- Prettier for formatting
- TypeScript strict mode enabled

Run linting:

```bash
pnpm run lint
pnpm run lint:fix
```

## 🔐 Security

The application includes several security features:

- **Helmet** - Security headers
- **CORS** - Controlled cross-origin access
- **Rate limiting** - Configurable via environment variables
- **Input validation** - Using Zod schemas

## 🤝 Contributing

Please follow the existing code style and conventions. All endpoints should return consistent API responses using the `ApiResponse` type.
