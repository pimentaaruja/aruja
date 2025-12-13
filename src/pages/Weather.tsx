import React from 'react'
import { SearchBar } from '@/components/SearchBar'
import { WeatherCard } from '@/components/WeatherCard'
import { WeatherForecast } from '@/components/WeatherForecast'
import { useAirportContext } from '@/contexts/AirportContext'
import { useWeatherData } from '@/hooks/useWeatherData'
import { MainLayout } from '@/layouts/MainLayout'
import { AirportData } from '@/types'

const forecastData = [
  { day: 'Mon', date: 'Dec 13', high: 15, low: 8, condition: 'Partly Cloudy', icon: '☁️', precipitationPercent: 10, windSpeed: 12, windDirection: 270 },
  { day: 'Tue', date: 'Dec 14', high: 14, low: 6, condition: 'Rainy', icon: '🌧️', precipitationPercent: 80, windSpeed: 18, windDirection: 280 },
  { day: 'Wed', date: 'Dec 15', high: 12, low: 4, condition: 'Cloudy', icon: '☁️', precipitationPercent: 40, windSpeed: 15, windDirection: 260 },
  { day: 'Thu', date: 'Dec 16', high: 13, low: 5, condition: 'Clear', icon: '☀️', precipitationPercent: 5, windSpeed: 10, windDirection: 250 },
  { day: 'Fri', date: 'Dec 17', high: 16, low: 9, condition: 'Sunny', icon: '☀️', precipitationPercent: 0, windSpeed: 8, windDirection: 240 },
  { day: 'Sat', date: 'Dec 18', high: 18, low: 11, condition: 'Sunny', icon: '☀️', precipitationPercent: 0, windSpeed: 7, windDirection: 230 },
  { day: 'Sun', date: 'Dec 19', high: 17, low: 10, condition: 'Partly Cloudy', icon: '⛅', precipitationPercent: 15, windSpeed: 11, windDirection: 260 },
]

export function Weather() {
  const { selectedAirport, setSelectedAirport } = useAirportContext()
  const { data: weatherData, loading: weatherLoading, error: weatherError } = useWeatherData(
    selectedAirport?.icao || null
  )

  const handleAirportSelect = (airport: AirportData) => {
    setSelectedAirport(airport)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-aviation-darkblue">Weather</h1>

        <SearchBar onAirportSelect={handleAirportSelect} />

        {selectedAirport && (
          <section className="space-y-6">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedAirport.name} ({selectedAirport.icao})
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                {selectedAirport.city}, {selectedAirport.country}
              </p>
            </div>

            {weatherError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
                <p className="font-semibold">Error Loading Weather</p>
                <p className="text-sm mt-1">{weatherError.message}</p>
              </div>
            )}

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

            <WeatherForecast forecast={forecastData} loading={weatherLoading} />
          </section>
        )}

        {!selectedAirport && (
          <section className="text-center py-12">
            <p className="text-gray-500 text-lg">
              Select an airport to view detailed weather information
            </p>
          </section>
        )}
      </div>
    </MainLayout>
  )
}
