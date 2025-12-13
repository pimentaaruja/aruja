import React, { useState } from 'react'
import { SearchBar } from '@/components/SearchBar'
import { WeatherCard } from '@/components/WeatherCard'
import { WeatherForecast } from '@/components/WeatherForecast'
import { FlightsList } from '@/components/FlightsList'
import { FlightMap } from '@/components/FlightMap'
import { useAirportContext } from '@/contexts/AirportContext'
import { useWeatherData } from '@/hooks/useWeatherData'
import { useFlightData } from '@/hooks/useFlightData'
import { MainLayout } from '@/layouts/MainLayout'
import { AirportData, Flight } from '@/types'

const forecastData = [
  { day: 'Mon', date: 'Dec 13', high: 15, low: 8, condition: 'Partly Cloudy', icon: '☁️', precipitationPercent: 10, windSpeed: 12, windDirection: 270 },
  { day: 'Tue', date: 'Dec 14', high: 14, low: 6, condition: 'Rainy', icon: '🌧️', precipitationPercent: 80, windSpeed: 18, windDirection: 280 },
  { day: 'Wed', date: 'Dec 15', high: 12, low: 4, condition: 'Cloudy', icon: '☁️', precipitationPercent: 40, windSpeed: 15, windDirection: 260 },
  { day: 'Thu', date: 'Dec 16', high: 13, low: 5, condition: 'Clear', icon: '☀️', precipitationPercent: 5, windSpeed: 10, windDirection: 250 },
  { day: 'Fri', date: 'Dec 17', high: 16, low: 9, condition: 'Sunny', icon: '☀️', precipitationPercent: 0, windSpeed: 8, windDirection: 240 },
  { day: 'Sat', date: 'Dec 18', high: 18, low: 11, condition: 'Sunny', icon: '☀️', precipitationPercent: 0, windSpeed: 7, windDirection: 230 },
  { day: 'Sun', date: 'Dec 19', high: 17, low: 10, condition: 'Partly Cloudy', icon: '⛅', precipitationPercent: 15, windSpeed: 11, windDirection: 260 },
]

export function Combined() {
  const { selectedAirport, setSelectedAirport } = useAirportContext()
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null)
  const [viewMode, setViewMode] = useState<'list' | 'map'>('map')

  const { data: weatherData, loading: weatherLoading } = useWeatherData(
    selectedAirport?.icao || null
  )

  const { data: flightsData, loading: flightsLoading } = useFlightData(
    selectedAirport?.latitude || null,
    selectedAirport?.longitude || null
  )

  const handleAirportSelect = (airport: AirportData) => {
    setSelectedAirport(airport)
    setSelectedFlight(null)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-start">
          <h1 className="text-3xl font-bold text-aviation-darkblue">Flight & Weather Overview</h1>
          {selectedAirport && (
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('map')}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  viewMode === 'map'
                    ? 'bg-aviation-darkblue text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Map
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                  viewMode === 'list'
                    ? 'bg-aviation-darkblue text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                List
              </button>
            </div>
          )}
        </div>

        <SearchBar onAirportSelect={handleAirportSelect} />

        {selectedAirport && (
          <section className="space-y-6">
            <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
              <h2 className="text-2xl font-bold text-aviation-darkblue">
                {selectedAirport.name}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                <div>
                  <p className="text-gray-600">ICAO</p>
                  <p className="font-bold text-lg text-aviation-darkblue">{selectedAirport.icao}</p>
                </div>
                <div>
                  <p className="text-gray-600">IATA</p>
                  <p className="font-bold text-lg text-aviation-darkblue">{selectedAirport.iata}</p>
                </div>
                <div>
                  <p className="text-gray-600">Elevation</p>
                  <p className="font-bold text-aviation-darkblue">{selectedAirport.elevation} ft</p>
                </div>
                <div>
                  <p className="text-gray-600">Location</p>
                  <p className="font-bold text-aviation-darkblue">
                    {selectedAirport.latitude.toFixed(2)}, {selectedAirport.longitude.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            {/* Map View */}
            {viewMode === 'map' && (
              <div className="w-full h-screen -mx-6 -my-6">
                <FlightMap
                  airport={selectedAirport}
                  flights={flightsData}
                  loading={flightsLoading}
                  onFlightSelect={setSelectedFlight}
                />
              </div>
            )}

            {/* List View */}
            {viewMode === 'list' && (
              <>
            {/* Two-column layout for weather and flights */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weather Column */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-aviation-darkblue">Weather</h3>
                {weatherData ? (
                  <WeatherCard data={weatherData} />
                ) : (
                  <WeatherCard
                    loading={weatherLoading}
                    data={{
                      icao: selectedAirport.icao,
                      metar: '',
                      taf: '',
                      wind: { direction: 0, speed: 0 },
                      visibility: 0,
                      temperature: 0,
                      dewpoint: 0,
                      altimeter: 0,
                      conditions: [],
                      alerts: [],
                      timestamp: new Date().toISOString(),
                    }}
                  />
                )}
              </div>

              {/* Flights Column */}
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-aviation-darkblue">
                  Nearby Flights ({flightsData.length})
                </h3>
                <FlightsList
                  flights={flightsData.slice(0, 10)}
                  loading={flightsLoading}
                  onFlightSelect={setSelectedFlight}
                />
              </div>
            </div>

                {/* Full-width forecast */}
                <WeatherForecast forecast={forecastData} loading={weatherLoading} />

                {/* Selected Flight Details */}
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
                    </div>
                  </div>
                )}
              </>
            )}
          </section>
        )}

        {!selectedAirport && (
          <section className="text-center py-12">
            <p className="text-gray-500 text-lg">
              Select an airport to view weather and nearby flights
            </p>
          </section>
        )}
      </div>
    </MainLayout>
  )
}
