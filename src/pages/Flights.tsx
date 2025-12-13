import React, { useState } from 'react'
import { SearchBar } from '@/components/SearchBar'
import { FlightsList } from '@/components/FlightsList'
import { useAirportContext } from '@/contexts/AirportContext'
import { useFlightData } from '@/hooks/useFlightData'
import { MainLayout } from '@/layouts/MainLayout'
import { AirportData, Flight } from '@/types'

export function Flights() {
  const { selectedAirport, setSelectedAirport } = useAirportContext()
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null)
  const { data: flightsData, loading: flightsLoading, error: flightsError } = useFlightData(
    selectedAirport?.latitude || null,
    selectedAirport?.longitude || null,
    { refreshInterval: 30000 }
  )

  const handleAirportSelect = (airport: AirportData) => {
    setSelectedAirport(airport)
    setSelectedFlight(null)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-aviation-darkblue">Nearby Flights</h1>

        <SearchBar onAirportSelect={handleAirportSelect} />

        {selectedAirport && (
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                Flights near {selectedAirport.name} ({selectedAirport.icao})
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                {selectedAirport.city}, {selectedAirport.country}
              </p>
            </div>

            {flightsError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <p className="font-semibold">Error Loading Flights</p>
                <p className="text-sm mt-1">{flightsError.message}</p>
              </div>
            )}

            <FlightsList
              flights={flightsData}
              loading={flightsLoading}
              onFlightSelect={setSelectedFlight}
            />

            {selectedFlight && (
              <div className="card p-6 border-l-4 border-aviation-darkblue">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-aviation-darkblue">
                      {selectedFlight.callsign}
                    </h3>
                    <p className="text-gray-600">
                      {selectedFlight.airline} • {selectedFlight.aircraftType}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedFlight(null)}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                    aria-label="Close details"
                  >
                    ✕
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Route</p>
                    <p className="font-bold text-aviation-darkblue mt-1">
                      {selectedFlight.departure} → {selectedFlight.arrival}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Altitude</p>
                    <p className="font-bold text-aviation-darkblue mt-1">
                      {(selectedFlight.altitude * 100).toLocaleString()} ft
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Speed</p>
                    <p className="font-bold text-aviation-darkblue mt-1">
                      {selectedFlight.speed} kt
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Heading</p>
                    <p className="font-bold text-aviation-darkblue mt-1">
                      {selectedFlight.heading}°
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Status</p>
                    <p className="font-bold text-aviation-darkblue mt-1">
                      {selectedFlight.status.charAt(0).toUpperCase() + selectedFlight.status.slice(1)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Last Update</p>
                    <p className="font-bold text-aviation-darkblue mt-1 text-sm">
                      {new Date(selectedFlight.lastUpdate).toLocaleTimeString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Latitude</p>
                    <p className="font-bold text-aviation-darkblue mt-1 text-sm">
                      {selectedFlight.latitude.toFixed(4)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Longitude</p>
                    <p className="font-bold text-aviation-darkblue mt-1 text-sm">
                      {selectedFlight.longitude.toFixed(4)}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {!selectedAirport && (
          <section className="text-center py-12">
            <p className="text-gray-500 text-lg">
              Select an airport to view nearby flights
            </p>
          </section>
        )}
      </div>
    </MainLayout>
  )
}
