import React from 'react'
import { DayForecast } from '@/types'

interface WeatherForecastProps {
  forecast: DayForecast[]
  loading?: boolean
}

export function WeatherForecast({ forecast, loading }: WeatherForecastProps) {
  if (loading) {
    return <WeatherForecastSkeleton />
  }

  const getWeatherIcon = (condition: string): string => {
    const lower = condition.toLowerCase()
    if (lower.includes('thunderstorm')) return '⛈️'
    if (lower.includes('rain')) return '🌧️'
    if (lower.includes('snow')) return '❄️'
    if (lower.includes('cloud')) return '☁️'
    if (lower.includes('clear') || lower.includes('sunny')) return '☀️'
    return '🌤️'
  }

  return (
    <div className="card p-4 md:p-6">
      <h2 className="text-xl font-bold text-aviation-darkblue mb-4">7-Day Forecast</h2>
      
      <div className="overflow-x-auto -mx-4 md:mx-0">
        <div className="flex gap-3 p-4 md:p-0 md:grid md:grid-cols-4 lg:grid-cols-7">
          {forecast.map((day) => (
            <div
              key={day.date}
              className="flex-shrink-0 w-24 md:w-auto bg-gradient-to-br from-blue-50 to-white p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
            >
              <p className="font-semibold text-gray-900 text-sm">{day.day}</p>
              <p className="text-xs text-gray-500 mt-1">{day.date}</p>
              
              <div className="text-3xl my-3">{getWeatherIcon(day.condition)}</div>
              
              <div className="space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-sm font-bold text-aviation-darkblue">{day.high}°</span>
                  <span className="text-sm text-gray-500">{day.low}°</span>
                </div>
                
                <p className="text-xs text-gray-600 truncate">{day.condition}</p>
                
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600">💧 Precip</span>
                    <span className="font-semibold text-aviation-darkblue">{day.precipitationPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className="bg-blue-500 h-1.5 rounded-full transition-all"
                      style={{ width: `${day.precipitationPercent}%` }}
                      aria-label={`${day.precipitationPercent}% precipitation chance`}
                    ></div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between text-xs pt-1 border-t border-gray-200">
                  <span className="text-gray-600">💨 Wind</span>
                  <span className="font-semibold text-aviation-darkblue">{day.windSpeed} kt</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function WeatherForecastSkeleton() {
  return (
    <div className="card p-4 md:p-6">
      <div className="h-6 w-48 skeleton mb-4"></div>
      <div className="grid grid-cols-4 lg:grid-cols-7 gap-3">
        {[1, 2, 3, 4, 5, 6, 7].map((i) => (
          <div key={i} className="bg-blue-50 p-4 rounded-lg space-y-3 animate-pulse">
            <div className="h-4 w-16 skeleton"></div>
            <div className="h-4 w-12 skeleton"></div>
            <div className="h-8 w-8 skeleton rounded-full"></div>
            <div className="space-y-2">
              <div className="h-4 w-20 skeleton"></div>
              <div className="h-3 w-16 skeleton"></div>
              <div className="h-2 w-full skeleton rounded-full"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
