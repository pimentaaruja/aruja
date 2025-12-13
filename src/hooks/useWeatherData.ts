import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { WeatherData } from '@/types'

interface UseWeatherDataOptions {
  autoRefresh?: boolean
  refreshInterval?: number
  onError?: (error: Error) => void
}

export function useWeatherData(
  icao: string | null,
  options: UseWeatherDataOptions = {}
) {
  const {
    autoRefresh = true,
    refreshInterval = 60000, // 60 seconds
    onError,
  } = options

  const [data, setData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchWeather = useCallback(async () => {
    if (!icao) {
      setData(null)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await axios.get(`/api/weather/${icao}`, {
        timeout: 10000,
      })

      setData(response.data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch weather data')
      setError(error)
      onError?.(error)
    } finally {
      setLoading(false)
    }
  }, [icao, onError])

  useEffect(() => {
    fetchWeather()

    if (!autoRefresh || !icao) return

    const interval = setInterval(fetchWeather, refreshInterval)
    return () => clearInterval(interval)
  }, [fetchWeather, autoRefresh, refreshInterval, icao])

  return {
    data,
    loading,
    error,
    refetch: fetchWeather,
  }
}
