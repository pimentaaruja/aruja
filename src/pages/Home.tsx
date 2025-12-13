import React from 'react'
import { SearchBar } from '@/components/SearchBar'
import { WeatherCard } from '@/components/WeatherCard'
import { WeatherForecast } from '@/components/WeatherForecast'
import { FlightsList } from '@/components/FlightsList'
import { useAirportContext } from '@/contexts/AirportContext'
import { useWeatherData } from '@/hooks/useWeatherData'
import { useFlightData } from '@/hooks/useFlightData'
import { MainLayout } from '@/layouts/MainLayout'
import { AirportData, Flight } from '@/types'

export function Home() {
  const { selectedAirport, setSelectedAirport } = useAirportContext()
  const [selectedFlight, setSelectedFlight] = React.useState<Flight | null>(null)

  // Fetch weather data
  const { data: weatherData, loading: weatherLoading, error: weatherError } = useWeatherData(
    selectedAirport?.icao || null
  )

  // Fetch flights data
  const { data: flightsData, loading: flightsLoading, error: flightsError } = useFlightData(
    selectedAirport?.latitude || null,
    selectedAirport?.longitude || null
  )

  // Dummy forecast data (would come from backend in real app)
  const forecastData = [
    { day: 'Mon', date: 'Dec 13', high: 15, low: 8, condition: 'Partly Cloudy', icon: '☁️', precipitationPercent: 10, windSpeed: 12, windDirection: 270 },
    { day: 'Tue', date: 'Dec 14', high: 14, low: 6, condition: 'Rainy', icon: '🌧️', precipitationPercent: 80, windSpeed: 18, windDirection: 280 },
    { day: 'Wed', date: 'Dec 15', high: 12, low: 4, condition: 'Cloudy', icon: '☁️', precipitationPercent: 40, windSpeed: 15, windDirection: 260 },
    { day: 'Thu', date: 'Dec 16', high: 13, low: 5, condition: 'Clear', icon: '☀️', precipitationPercent: 5, windSpeed: 10, windDirection: 250 },
    { day: 'Fri', date: 'Dec 17', high: 16, low: 9, condition: 'Sunny', icon: '☀️', precipitationPercent: 0, windSpeed: 8, windDirection: 240 },
    { day: 'Sat', date: 'Dec 18', high: 18, low: 11, condition: 'Sunny', icon: '☀️', precipitationPercent: 0, windSpeed: 7, windDirection: 230 },
    { day: 'Sun', date: 'Dec 19', high: 17, low: 10, condition: 'Partly Cloudy', icon: '⛅', precipitationPercent: 15, windSpeed: 11, windDirection: 260 },
  ]

  const handleAirportSelect = (airport: AirportData) => {
    setSelectedAirport(airport)
    setSelectedFlight(null)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Search Bar Section */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Select an Airport</h2>
          <SearchBar onAirportSelect={handleAirportSelect} />
        </section>

        {/* Weather and Flights Section */}
        {selectedAirport && (
          <section className="space-y-6">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                {selectedAirport.name} ({selectedAirport.icao})
              </h2>
              <p className="text-gray-600 text-sm mb-4">
                {selectedAirport.city}, {selectedAirport.country} • Elevation: {selectedAirport.elevation} ft
              </p>
            </div>

            {/* Weather Error */}
            {weatherError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <p className="font-semibold">Weather Error</p>
                <p className="text-sm">{weatherError.message}</p>
              </div>
            )}

            {/* Weather Card */}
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

            {/* Forecast */}
            <WeatherForecast forecast={forecastData} loading={weatherLoading} />

            {/* Flights Error */}
            {flightsError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <p className="font-semibold">Flights Error</p>
                <p className="text-sm">{flightsError.message}</p>
              </div>
            )}

            {/* Flights List */}
            <FlightsList
              flights={flightsData}
              loading={flightsLoading}
              onFlightSelect={setSelectedFlight}
            />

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

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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
                      {selectedFlight.status}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-gray-600 uppercase">Last Update</p>
                    <p className="font-bold text-aviation-darkblue mt-1 text-sm">
                      {new Date(selectedFlight.lastUpdate).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Empty state */}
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
