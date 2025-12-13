import React from 'react'
import { MainLayout } from '@/layouts/MainLayout'
import { getLastKnownFlights, getLastKnownWeather } from '@/utils/offlineData'

export function Offline() {
  const weather = getLastKnownWeather()
  const flights = getLastKnownFlights()

  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-aviation-darkblue">Offline</h1>
        <p className="text-gray-700">
          You are offline. AeroTrack will show the last cached weather/flight data when available.
        </p>

        <section className="card p-4 md:p-6 space-y-2">
          <h2 className="text-xl font-bold text-aviation-darkblue">Last Known Weather</h2>
          {weather ? (
            <div className="text-sm text-gray-700 space-y-1">
              <div>
                <span className="font-semibold">Airport:</span> {weather.icao}
              </div>
              <div>
                <span className="font-semibold">METAR:</span> {weather.metar}
              </div>
              <div>
                <span className="font-semibold">Updated:</span> {new Date(weather.timestamp).toLocaleString()}
              </div>
            </div>
          ) : (
            <p className="text-gray-600 text-sm">No cached weather data found.</p>
          )}
        </section>

        <section className="card p-4 md:p-6 space-y-2">
          <h2 className="text-xl font-bold text-aviation-darkblue">Last Known Flights</h2>
          {flights && flights.length > 0 ? (
            <div className="text-sm text-gray-700">
              <div className="mb-2">Cached flights: {flights.length}</div>
              <ul className="list-disc pl-5 space-y-1">
                {flights.slice(0, 10).map((f) => (
                  <li key={f.callsign}>
                    {f.callsign} • {f.departure} → {f.arrival} • {f.altitude * 100} ft
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-gray-600 text-sm">No cached flight data found.</p>
          )}
        </section>
      </div>
    </MainLayout>
  )
}
