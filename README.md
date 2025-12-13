# AeroTrack Frontend

Modern React frontend for AeroTrack - A real-time aviation monitoring and flight tracking application inspired by FlightRadar24 and AeroWeather.

## Features

- 🛩️ **Airport Search** - ICAO code search with autocomplete and geolocation support
- 🌤️ **Weather Data** - Real-time METAR/TAF data with parsed conditions, wind, visibility, and alerts
- 📊 **7-Day Forecast** - Weather forecasts with visual indicators and precipitation chances
- ✈️ **Flight Tracking** - Table and card views of nearby flights with sortable columns
- 📍 **Combined View** - Weather and flight data side-by-side
- 🎯 **Responsive Design** - Mobile-first approach with tablet and desktop breakpoints
- ♿ **Accessibility** - ARIA labels, keyboard navigation, and focus states
- 🎨 **Aviation Theme** - Professional blue and gray color scheme

## Tech Stack

- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **State Management**: Zustand for global state, Context API for airport selection
- **Styling**: Tailwind CSS with custom aviation theme colors
- **HTTP Client**: Axios
- **Build Tool**: Vite
- **Testing**: Ready for Jest/Vitest integration

## Project Structure

```
src/
├── components/        # Reusable UI components
│   ├── SearchBar.tsx
│   ├── WeatherCard.tsx
│   ├── WeatherForecast.tsx
│   ├── FlightsList.tsx
│   ├── TabNavigation.tsx
│   └── ErrorBoundary.tsx
├── pages/            # Page components for routing
│   ├── Home.tsx
│   ├── Weather.tsx
│   ├── Flights.tsx
│   └── Combined.tsx
├── layouts/          # Layout components
│   └── MainLayout.tsx
├── contexts/         # React Context for global state
│   └── AirportContext.tsx
├── hooks/            # Custom React hooks
│   ├── useWeatherData.ts
│   └── useFlightData.ts
├── types/            # TypeScript type definitions
│   └── index.ts
├── styles/           # CSS files
│   └── index.css
├── App.tsx           # Main app component with routing
└── main.tsx          # Entry point
```

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

This starts a development server at `http://localhost:3000` with hot module reloading.

## Build

```bash
npm run build
```

Builds the app for production to the `dist` folder.

## Preview

```bash
npm run preview
```

Preview the production build locally.

## Type Checking

```bash
npm run type-check
```

## Linting

```bash
npm run lint
```

## Backend Integration

The frontend expects the following API endpoints:

### Airport Search
- `GET /api/airports/search?q={query}` - Search airports by ICAO/name
- `GET /api/airport/{icao}` - Get airport details
- `GET /api/airport/nearest?latitude={lat}&longitude={lon}` - Find nearest airport

### Weather
- `GET /api/weather/{icao}` - Get weather data for airport (METAR, TAF, conditions)

### Flights
- `GET /api/flights/{latitude}/{longitude}?radius={km}` - Get flights within radius

## Component Documentation

### SearchBar
Input with ICAO validation, autocomplete suggestions, and geolocation support.

```tsx
<SearchBar onAirportSelect={(airport) => console.log(airport)} />
```

### WeatherCard
Displays current weather conditions with wind, visibility, temperature, and alerts.

```tsx
<WeatherCard data={weatherData} loading={isLoading} />
```

### WeatherForecast
7-day forecast with visual indicators and precipitation percentages.

```tsx
<WeatherForecast forecast={forecastData} loading={isLoading} />
```

### FlightsList
Table and card view of nearby flights with sorting and filtering.

```tsx
<FlightsList 
  flights={flightsData} 
  loading={isLoading}
  onFlightSelect={(flight) => console.log(flight)}
/>
```

### TabNavigation
Sticky navigation tabs with swipe support on mobile.

```tsx
<TabNavigation tabs={customTabs} />
```

## Hooks

### useWeatherData
Custom hook for fetching weather data with auto-refresh.

```tsx
const { data, loading, error, refetch } = useWeatherData(icao, {
  autoRefresh: true,
  refreshInterval: 60000,
})
```

### useFlightData
Custom hook for fetching flight data with auto-refresh.

```tsx
const { data, loading, error, refetch } = useFlightData(latitude, longitude, {
  autoRefresh: true,
  refreshInterval: 30000,
  radius: 100,
})
```

## Context

### AirportContext
Global airport selection state with recent airports persistence.

```tsx
const { selectedAirport, setSelectedAirport, recentAirports } = useAirportContext()
```

## Styling

### Tailwind Configuration
Custom colors for aviation theme:
- `aviation-dark`: #0f172a (dark blue)
- `aviation-darkblue`: #1e40af (primary blue)
- `aviation-blue`: #3b82f6 (secondary blue)

Responsive breakpoints:
- sm: 640px (mobile)
- md: 768px (tablet)
- lg: 1024px (desktop)

## Accessibility

- ARIA labels on all interactive elements
- Keyboard navigation support
- Focus states on all buttons and inputs
- Error messages linked to form fields
- Sufficient color contrast ratios
- Touch-friendly buttons (44px minimum tap target)

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Mobile browsers (iOS Safari, Chrome Mobile)

## License

Proprietary - AeroTrack
