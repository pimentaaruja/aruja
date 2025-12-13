export type FlightState = 'airborne' | 'ground' | 'emergency' | 'takeoff' | 'landing'

const STATE_COLORS: Record<FlightState, string> = {
  airborne: '#2563eb',
  ground: '#9ca3af',
  emergency: '#ef4444',
  takeoff: '#f59e0b',
  landing: '#8b5cf6',
}

export function generateAircraftSVG(heading: number, state: FlightState = 'airborne'): string {
  const color = STATE_COLORS[state]

  const svg = `
    <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(${heading} 12 12)">
        <polygon points="12,2 22,22 12,18 2,22" fill="${color}" stroke="white" stroke-width="1"/>
        <circle cx="12" cy="12" r="1.5" fill="white"/>
      </g>
    </svg>
  `

  return svg
}

export function generateAirportSVG(): string {
  const svg = `
    <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
      <circle cx="16" cy="16" r="14" fill="#dc2626" stroke="white" stroke-width="2"/>
      <text x="16" y="21" text-anchor="middle" font-size="10" font-weight="bold" fill="white">✈</text>
    </svg>
  `

  return svg
}

export function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;base64,${btoa(svg)}`
}

export function getFlightState(status: string, altitude: number): FlightState {
  switch (status) {
    case 'in-flight':
      return 'airborne'
    case 'landed':
      return 'ground'
    case 'scheduled':
    case 'boarding':
      return 'ground'
    case 'cancelled':
      return 'emergency'
    default:
      return altitude > 1000 ? 'airborne' : 'ground'
  }
}

export function getCompassDirection(heading: number): string {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
  const index = Math.round(heading / 22.5) % 16
  return directions[index]
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

export function kmToNauticalMiles(km: number): number {
  return km / 1.852
}
