import { Flight } from '@/types'

export function dedupeFlights(flights: Flight[]) {
  const byCallsign = new Map<string, Flight>()

  for (const flight of flights) {
    const existing = byCallsign.get(flight.callsign)
    if (!existing) {
      byCallsign.set(flight.callsign, flight)
      continue
    }

    const existingTs = Date.parse(existing.lastUpdate)
    const nextTs = Date.parse(flight.lastUpdate)

    if (!Number.isNaN(nextTs) && (Number.isNaN(existingTs) || nextTs >= existingTs)) {
      byCallsign.set(flight.callsign, flight)
    }
  }

  return [...byCallsign.values()]
}
