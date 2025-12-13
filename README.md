# AeroTrack

A modern flight tracking application built with React and Node.js.

## 📋 Overview

AeroTrack is a full-stack application for tracking and monitoring flights in real-time. The project is organized as a monorepo with separate frontend and backend workspaces.

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Package Manager**: pnpm with workspace support

## 📁 Project Structure

```
aerotrack-monorepo/
├── frontend/          # React frontend application
├── backend/           # Express backend API
├── pnpm-workspace.yaml
├── package.json       # Root workspace configuration
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- pnpm >= 8.0.0

Install pnpm if you haven't already:

```bash
npm install -g pnpm
```

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd aerotrack-monorepo
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up environment variables:

```bash
# Copy example env files
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
```

4. Update the `.env` files with your configuration.

### Development

Run both frontend and backend in development mode:

```bash
pnpm run dev
```

Or run them separately:

```bash
# Frontend only
pnpm run dev:frontend

# Backend only
pnpm run dev:backend
```

### Building

Build both applications:

```bash
pnpm run build
```

Or build them separately:

```bash
# Frontend only
pnpm run build:frontend

# Backend only
pnpm run build:backend
```

### Testing

Run tests for both applications:

```bash
pnpm run test
```

Or test them separately:

```bash
# Frontend only
pnpm run test:frontend

# Backend only
pnpm run test:backend
```

### Linting & Formatting

```bash
# Lint all code
pnpm run lint

# Fix linting issues
pnpm run lint:fix

# Format all code
pnpm run format

# Check formatting
pnpm run format:check
```

## 📦 Workspaces

### Frontend

The frontend application is built with:
- **Vite** for fast development and optimized builds
- **React 18** with TypeScript
- **Tailwind CSS** for styling with a mobile-first approach
- **React Router** for navigation

See [frontend/README.md](frontend/README.md) for more details.

### Backend

The backend API is built with:
- **Express** for the HTTP server
- **TypeScript** for type safety
- **ESM** module system

See [backend/README.md](backend/README.md) for more details.

## 🛠️ Development Tools

- **TypeScript**: Static type checking
- **ESLint**: Code linting
- **Prettier**: Code formatting
- **Vite**: Fast frontend tooling

## 📝 Scripts Reference

| Command | Description |
|---------|-------------|
| `pnpm run dev` | Start both frontend and backend in dev mode |
| `pnpm run build` | Build both applications for production |
| `pnpm run test` | Run all tests |
| `pnpm run lint` | Lint all code |
| `pnpm run format` | Format all code with Prettier |
| `pnpm run clean` | Clean all build artifacts and dependencies |

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting a PR.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🔗 Links

- [Documentation](docs/)
- [Issue Tracker](issues/)
- [Changelog](CHANGELOG.md)
