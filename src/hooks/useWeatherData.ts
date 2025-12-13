import { useState, useEffect, useCallback } from 'react'
import { WeatherData } from '@/types'
import { apiClient } from '@/utils/apiClient'
import { normalizeApiError } from '@/utils/apiError'
import { getCachedValue, lastKeyStorage, setCachedValue } from '@/utils/cache'

interface UseWeatherDataOptions {
  autoRefresh?: boolean
  refreshInterval?: number
  cacheTTL?: number
  onError?: (error: Error) => void
}

export function useWeatherData(icao: string | null, options: UseWeatherDataOptions = {}) {
  const {
    autoRefresh = true,
    refreshInterval = 60000, // 60 seconds
    cacheTTL = 60000,
    onError,
  } = options

  const [data, setData] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const cacheKey = icao ? `weather:${icao}` : null

  const fetchWeather = useCallback(async () => {
    if (!icao || !cacheKey) {
      setData(null)
      return
    }

    const cached = getCachedValue<WeatherData>(cacheKey)
    if (cached) {
      setData(cached)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.get(`/api/weather/${icao}`, {
        timeout: 10000,
      })

      setData(response.data)
      setCachedValue(cacheKey, response.data, cacheTTL)
      lastKeyStorage.set('weather', cacheKey)
    } catch (err) {
      const normalized = normalizeApiError(err, 'Failed to fetch weather data')
      setError(normalized)
      onError?.(normalized)

      const stale = getCachedValue<WeatherData>(cacheKey, { allowExpired: true })
      if (stale) {
        setData(stale)
      }
    } finally {
      setLoading(false)
    }
  }, [icao, cacheKey, cacheTTL, onError])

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
