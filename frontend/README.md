# AeroTrack Frontend

The frontend application for AeroTrack, built with React, TypeScript, Vite, and Tailwind CSS.

## 🛠️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Vitest** - Unit testing framework

## 📁 Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components
│   ├── layouts/        # Layout components
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Utility functions
│   ├── types/          # TypeScript type definitions
│   ├── styles/         # Global styles and Tailwind config
│   ├── App.tsx         # Root component
│   └── main.tsx        # Application entry point
├── index.html          # HTML template
├── vite.config.ts      # Vite configuration
├── tailwind.config.js  # Tailwind CSS configuration
├── postcss.config.js   # PostCSS configuration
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
VITE_API_BASE_URL=http://localhost:3000/api
VITE_USER_AGENT=AeroTrack/0.1.0
```

### Development

Start the development server:

```bash
pnpm run dev
```

The application will be available at `http://localhost:5173`.

### Building

Build the application for production:

```bash
pnpm run build
```

Preview the production build:

```bash
pnpm run preview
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

Run tests with UI:

```bash
pnpm run test:ui
```

## 🎨 Styling

This project uses Tailwind CSS with a mobile-first approach. The design system includes:

### Breakpoints

- `xs`: 475px
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px
- `2xl`: 1536px

### Custom Components

Utility classes for common components are defined in `src/styles/index.css`:

- `.btn` - Base button styles
- `.btn-primary` - Primary button variant
- `.btn-secondary` - Secondary button variant
- `.card` - Card container
- `.input` - Form input styles

### Usage Example

```tsx
import { Card } from '@components/Card';

function MyComponent() {
  return (
    <Card className="max-w-md">
      <h2 className="text-xl font-bold mb-4">Title</h2>
      <p className="text-gray-600">Content</p>
      <button className="btn-primary mt-4">
        Click Me
      </button>
    </Card>
  );
}
```

## 📦 Path Aliases

The project uses path aliases for cleaner imports:

- `@/` → `src/`
- `@components/` → `src/components/`
- `@pages/` → `src/pages/`
- `@hooks/` → `src/hooks/`
- `@utils/` → `src/utils/`
- `@types/` → `src/types/`
- `@styles/` → `src/styles/`
- `@layouts/` → `src/layouts/`

## 🔌 API Integration

The API client is configured in `src/utils/api.ts` and uses environment variables for configuration:

```typescript
import { apiClient } from '@utils/api';

const data = await apiClient.get('/flights');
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

## 🤝 Contributing

Please follow the existing code style and conventions. All components should be typed with TypeScript interfaces.
