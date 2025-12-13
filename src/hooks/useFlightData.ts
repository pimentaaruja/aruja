import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import { Flight } from '@/types'

interface UseFlightDataOptions {
  autoRefresh?: boolean
  refreshInterval?: number
  radius?: number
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
    onError,
  } = options

  const [data, setData] = useState<Flight[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const fetchFlights = useCallback(async () => {
    if (latitude === null || longitude === null) {
      setData([])
      return
    }

    try {
      setLoading(true)
      setError(null)

      const response = await axios.get(`/api/flights/${latitude}/${longitude}`, {
        params: { radius },
        timeout: 10000,
      })

      setData(response.data)
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to fetch flight data')
      setError(error)
      onError?.(error)
    } finally {
      setLoading(false)
    }
  }, [latitude, longitude, radius, onError])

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
