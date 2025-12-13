import React from 'react'
import { WeatherData } from '@/types'

interface WeatherCardProps {
  data: WeatherData
  loading?: boolean
}

export function WeatherCard({ data, loading }: WeatherCardProps) {
  if (loading) {
    return <WeatherCardSkeleton />
  }

  const getWindDirection = (degrees: number): string => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']
    const index = Math.round((degrees % 360) / 22.5)
    return directions[index % 16]
  }

  const getConditionIcon = (condition: string): string => {
    const lower = condition.toLowerCase()
    if (lower.includes('thunderstorm')) return '⛈️'
    if (lower.includes('rain')) return '🌧️'
    if (lower.includes('snow')) return '❄️'
    if (lower.includes('cloud')) return '☁️'
    if (lower.includes('fog')) return '🌫️'
    return '🌤️'
  }

  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-aviation-darkblue">
            {data.temperature}°C
          </h2>
          <p className="text-gray-600 mt-1">
            Dew point: {data.dewpoint}°C
          </p>
        </div>
        <div className="text-4xl">
          {data.conditions.length > 0 ? getConditionIcon(data.conditions[0]) : '🌤️'}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Wind</p>
          <p className="text-lg font-bold text-aviation-darkblue mt-1">
            {data.wind.direction}°
          </p>
          <p className="text-sm text-gray-600">
            {getWindDirection(data.wind.direction)} {data.wind.speed} kt
            {data.wind.gust && ` G${data.wind.gust}`}
          </p>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Visibility</p>
          <p className="text-lg font-bold text-aviation-darkblue mt-1">
            {(data.visibility / 1000).toFixed(1)}
          </p>
          <p className="text-sm text-gray-600">km</p>
        </div>

        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Altimeter</p>
          <p className="text-lg font-bold text-aviation-darkblue mt-1">
            {data.altimeter.toFixed(2)}
          </p>
          <p className="text-sm text-gray-600">inHg</p>
        </div>
      </div>

      {data.conditions.length > 0 && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-2">Conditions</p>
          <div className="flex flex-wrap gap-2">
            {data.conditions.map((condition) => (
              <span
                key={condition}
                className="inline-block px-3 py-1 bg-white border border-gray-300 rounded-full text-sm text-gray-700"
              >
                {condition}
              </span>
            ))}
          </div>
        </div>
      )}

      {data.alerts.length > 0 && (
        <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
          <h3 className="font-semibold text-red-900 mb-2">Weather Alerts</h3>
          <ul className="space-y-2">
            {data.alerts.map((alert, idx) => (
              <li key={idx} className="text-sm text-red-800">
                <span className="font-semibold">{alert.type}:</span> {alert.message}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="text-xs text-gray-500 pt-4 border-t border-gray-200">
        <p>METAR: {data.metar}</p>
        <p className="mt-1">TAF: {data.taf}</p>
        <p className="mt-2">Updated: {new Date(data.timestamp).toLocaleString()}</p>
      </div>
    </div>
  )
}

function WeatherCardSkeleton() {
  return (
    <div className="card p-6 space-y-6 animate-pulse">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-10 w-32 skeleton"></div>
          <div className="h-4 w-48 skeleton"></div>
        </div>
        <div className="h-16 w-16 skeleton rounded-full"></div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-blue-50 p-4 rounded-lg space-y-2">
            <div className="h-3 w-20 skeleton"></div>
            <div className="h-6 w-24 skeleton"></div>
            <div className="h-3 w-32 skeleton"></div>
          </div>
        ))}
      </div>

      <div className="h-20 skeleton rounded-lg"></div>
    </div>
  )
}
