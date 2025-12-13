import React, { useMemo, useState } from 'react'
import { Flight } from '@/types'

interface FlightMapProps {
  flights: Flight[]
  onFlightSelect?: (flight: Flight) => void
}

export function FlightMap({ flights, onFlightSelect }: FlightMapProps) {
  const [showFlightsLayer, setShowFlightsLayer] = useState(true)

  const markers = useMemo(() => {
    if (!showFlightsLayer) return []
    return flights.map((f) => ({
      id: f.callsign,
      latitude: f.latitude,
      longitude: f.longitude,
    }))
  }, [flights, showFlightsLayer])

  return (
    <div className="card p-4 md:p-6 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold text-aviation-darkblue">Map</h2>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={showFlightsLayer}
            onChange={(e) => setShowFlightsLayer(e.target.checked)}
          />
          Flights layer
        </label>
      </div>

      <div
        className="bg-gray-100 border border-gray-200 rounded-lg h-64 flex items-center justify-center text-gray-600 text-sm"
        aria-label="Flight map"
      >
        Map placeholder (markers: {markers.length})
      </div>

      {showFlightsLayer && markers.length > 0 && (
        <ul className="text-sm text-gray-700 space-y-1" aria-label="Map markers">
          {markers.map((m) => {
            const flight = flights.find((f) => f.callsign === m.id)
            return (
              <li key={m.id}>
                <button
                  className="underline hover:text-aviation-darkblue"
                  onClick={() => flight && onFlightSelect?.(flight)}
                >
                  {m.id} ({m.latitude.toFixed(2)}, {m.longitude.toFixed(2)})
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
