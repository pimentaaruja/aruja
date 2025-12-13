import { useState, useEffect, useCallback, useRef } from 'react'
import axios from 'axios'
import { Flight, WeatherData } from '@/types'

interface MapDataCache {
  flights: Map<string, Flight>
  weather: WeatherData | null
  lastFlightUpdate: number
  lastWeatherUpdate: number
}

interface UseMapDataOptions {
  flightRefreshInterval?: number
  weatherRefreshInterval?: number
  cacheTime?: number
  onError?: (error: Error) => void
}

const FLIGHT_REFRESH = 30000 // 30 seconds
const WEATHER_REFRESH = 60000 // 60 seconds

export function useMapData(
  latitude: number | null,
  longitude: number | null,
  icao: string | null,
  options: UseMapDataOptions = {}
) {
  const {
    flightRefreshInterval = FLIGHT_REFRESH,
    weatherRefreshInterval = WEATHER_REFRESH,
    onError,
  } = options

  const [flights, setFlights] = useState<Flight[]>([])
  const [weather, setWeather] = useState<WeatherData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<Error | null>(null)

  const cacheRef = useRef<MapDataCache>({
    flights: new Map(),
    weather: null,
    lastFlightUpdate: 0,
    lastWeatherUpdate: 0,
  })

  const abortControllerRef = useRef<AbortController | null>(null)

  const fetchFlights = useCallback(async () => {
    if (latitude === null || longitude === null) {
      setFlights([])
      return
    }

    const now = Date.now()
    const cache = cacheRef.current

    if (now - cache.lastFlightUpdate < flightRefreshInterval) {
      setFlights(Array.from(cache.flights.values()))
      return
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }

    abortControllerRef.current = new AbortController()

    try {
      setLoading(true)
      setError(null)

      const response = await axios.get<Flight[]>(
        `/api/flights/${latitude}/${longitude}`,
        {
          params: { radius: 100 },
          timeout: 10000,
          signal: abortControllerRef.current.signal,
        }
      )

      const flightMap = new Map<string, Flight>()
      response.data.forEach((flight) => {
        flightMap.set(flight.callsign, flight)
      })

      cache.flights = flightMap
      cache.lastFlightUpdate = now

      setFlights(response.data)
    } catch (err) {
      if (axios.isCancel(err)) {
        return
      }

      if (cache.flights.size > 0) {
        setFlights(Array.from(cache.flights.values()))
      }

      const error = err instanceof Error ? err : new Error('Failed to fetch flight data')
      setError(error)
      onError?.(error)
    } finally {
      setLoading(false)
    }
  }, [latitude, longitude, flightRefreshInterval, onError])

  const fetchWeather = useCallback(async () => {
    if (!icao) {
      setWeather(null)
      return
    }

    const now = Date.now()
    const cache = cacheRef.current

    if (now - cache.lastWeatherUpdate < weatherRefreshInterval && cache.weather) {
      setWeather(cache.weather)
      return
    }

    try {
      const response = await axios.get<WeatherData>(`/api/weather/${icao}`, {
        timeout: 10000,
      })

      cache.weather = response.data
      cache.lastWeatherUpdate = now

      setWeather(response.data)
    } catch (err) {
      if (cache.weather) {
        setWeather(cache.weather)
      }

      const error = err instanceof Error ? err : new Error('Failed to fetch weather data')
      onError?.(error)
    }
  }, [icao, weatherRefreshInterval, onError])

  useEffect(() => {
    fetchFlights()
    const flightInterval = setInterval(fetchFlights, flightRefreshInterval)

    return () => clearInterval(flightInterval)
  }, [fetchFlights, flightRefreshInterval])

  useEffect(() => {
    fetchWeather()
    const weatherInterval = setInterval(fetchWeather, weatherRefreshInterval)

    return () => clearInterval(weatherInterval)
  }, [fetchWeather, weatherRefreshInterval])

  return {
    flights,
    weather,
    loading,
    error,
    refetch: {
      flights: fetchFlights,
      weather: fetchWeather,
    },
  }
}
