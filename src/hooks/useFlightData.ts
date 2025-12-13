import { useState, useEffect, useCallback } from 'react'
import { Flight } from '@/types'
import { apiClient } from '@/utils/apiClient'
import { normalizeApiError } from '@/utils/apiError'
import { dedupeFlights } from '@/utils/flight'
import { getCachedValue, lastKeyStorage, setCachedValue } from '@/utils/cache'

interface UseFlightDataOptions {
  autoRefresh?: boolean
  refreshInterval?: number
  radius?: number
  cacheTTL?: number
  onError?: (error: Error) => void
}

export function useFlightData(
  latitude: number | null,
  longitude: number | null,
  options: UseFlightDataOptions = {}
) {
  const {
    autoRefresh = true,
    refreshInterval = 30000, // 30 seconds
    radius = 100, // km
    cacheTTL = 30000,
    onError,
  } = options

  const [data, setData] = useState<Flight[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const cacheKey =
    latitude === null || longitude === null ? null : `flights:${latitude}:${longitude}:${radius}`

  const fetchFlights = useCallback(async () => {
    if (latitude === null || longitude === null || !cacheKey) {
      setData([])
      return
    }

    const cached = getCachedValue<Flight[]>(cacheKey)
    if (cached) {
      setData(cached)
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await apiClient.get(`/api/flights/${latitude}/${longitude}`, {
        params: { radius },
        timeout: 10000,
      })

      const deduped = dedupeFlights(response.data)
      setData(deduped)
      setCachedValue(cacheKey, deduped, cacheTTL)
      lastKeyStorage.set('flights', cacheKey)
    } catch (err) {
      const normalized = normalizeApiError(err, 'Failed to fetch flight data')
      setError(normalized)
      onError?.(normalized)

      const stale = getCachedValue<Flight[]>(cacheKey, { allowExpired: true })
      if (stale) {
        setData(stale)
      }
    } finally {
      setLoading(false)
    }
  }, [latitude, longitude, radius, cacheKey, cacheTTL, onError])

  useEffect(() => {
    fetchFlights()

    if (!autoRefresh || latitude === null || longitude === null) return

    const interval = setInterval(fetchFlights, refreshInterval)
    return () => clearInterval(interval)
  }, [fetchFlights, autoRefresh, refreshInterval, latitude, longitude])

  return {
    data,
    loading,
    error,
    refetch: fetchFlights,
  }
}
