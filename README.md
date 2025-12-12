# Trading Shell

This is a React Application implementing the WinUI 3 Visual System for a Trading Platform.

## Features
- **Visual System**: Dark-first, gold accents, acrylic/mica effects.
- **Shell**: Sidebar navigation, Top ticker.
- **Modules**:
  - **Signals**: Live engine simulation, manual signal creation, history, R:R calculation.
  - **Strategies**: JSON strategy editor, visual builder placeholder.
  - **Journal**: Trade logging with emotions, tags, and stats.
  - **Risk Manager**: Risk calculator, daily/weekly limits with engine locking.
  - **Live Chart**: Mock live chart with gold gradients.

## Tech Stack
- React + TypeScript + Vite
- Fluent UI React Components (WinUI 3 styling)
- TailwindCSS (Utility classes)
- Zustand (State Management / MVVM)
- Recharts (Charting)

## Persistence
- State is persisted using `localStorage` (via Zustand Persist Middleware), simulating JSON persistence.

## Development
1. Install dependencies: `npm install`
2. Run dev server: `npm run dev`
3. Build: `npm run build`
