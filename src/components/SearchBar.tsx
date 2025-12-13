import React, { useState, useEffect, useRef, useCallback } from 'react'
import axios from 'axios'
import { AirportData } from '@/types'
import { useAirportContext } from '@/contexts/AirportContext'

interface SearchBarProps {
  onAirportSelect?: (airport: AirportData) => void
}

export function SearchBar({ onAirportSelect }: SearchBarProps) {
  const [input, setInput] = useState('')
  const [suggestions, setSuggestions] = useState<AirportData[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const suggestionsRef = useRef<HTMLDivElement>(null)
  const { recentAirports, addRecentAirport } = useAirportContext()

  // Validate ICAO code format (4 alphanumeric characters)
  const isValidICAO = (code: string): boolean => {
    return /^[A-Z0-9]{4}$/.test(code.toUpperCase())
  }

  // Fetch airport suggestions
  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.length < 1) {
      setSuggestions(recentAirports)
      setError(null)
      return
    }

    try {
      setIsLoadingSuggestions(true)
      setError(null)

      const response = await axios.get('/api/airports/search', {
        params: { q: query },
        timeout: 5000,
      })

      setSuggestions(response.data)
    } catch (err) {
      setError('Failed to fetch airport suggestions')
      setSuggestions([])
    } finally {
      setIsLoadingSuggestions(false)
    }
  }, [recentAirports])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSuggestions(input)
    }, 300) // Debounce

    return () => clearTimeout(timer)
  }, [input, fetchSuggestions])

  // Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectAirport = (airport: AirportData) => {
    setInput(airport.icao)
    setSuggestions([])
    setIsOpen(false)
    addRecentAirport(airport)
    onAirportSelect?.(airport)
  }

  const handleGeolocation = async () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser')
      return
    }

    try {
      setIsValidating(true)
      setError(null)

      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject)
      })

      const { latitude, longitude } = position.coords

      // Fetch airport at current location
      const response = await axios.get('/api/airport/nearest', {
        params: { latitude, longitude },
        timeout: 5000,
      })

      const airport: AirportData = response.data
      handleSelectAirport(airport)
    } catch (err) {
      if (err instanceof GeolocationPositionError) {
        setError('Unable to access your location. Please check browser permissions.')
      } else {
        setError('Failed to find airport at your location')
      }
    } finally {
      setIsValidating(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const upperInput = input.toUpperCase()

    if (!isValidICAO(upperInput)) {
      setError('ICAO code must be 4 alphanumeric characters (e.g., KJFK)')
      return
    }

    try {
      setIsValidating(true)
      setError(null)

      const response = await axios.get(`/api/airport/${upperInput}`)
      const airport: AirportData = response.data
      handleSelectAirport(airport)
    } catch (err) {
      setError(`Airport not found: ${upperInput}`)
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <div className="w-full">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => {
                setInput(e.target.value.toUpperCase())
                setIsOpen(true)
                setError(null)
              }}
              onFocus={() => setIsOpen(true)}
              placeholder="Enter airport ICAO (e.g., KJFK)"
              className="input"
              aria-label="Airport ICAO search"
              aria-autocomplete="list"
              aria-controls="airport-suggestions"
              aria-expanded={isOpen}
              maxLength={4}
            />
            {input && !isValidICAO(input) && input.length >= 4 && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <span className="text-red-500 text-lg">⚠️</span>
              </div>
            )}
          </div>

          {isOpen && (suggestions.length > 0 || input.length === 0) && (
            <div
              ref={suggestionsRef}
              id="airport-suggestions"
              className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-50"
            >
              {isLoadingSuggestions ? (
                <div className="p-3 text-center text-gray-500">Loading...</div>
              ) : suggestions.length > 0 ? (
                <ul className="max-h-64 overflow-y-auto">
                  {suggestions.map((airport) => (
                    <li key={airport.icao}>
                      <button
                        type="button"
                        onClick={() => handleSelectAirport(airport)}
                        className="w-full text-left px-4 py-2 hover:bg-blue-50 focus:bg-blue-50 focus:outline-none transition-colors"
                      >
                        <div className="font-semibold text-gray-900">{airport.icao}</div>
                        <div className="text-sm text-gray-600">
                          {airport.name} • {airport.city}, {airport.country}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={handleGeolocation}
          disabled={isValidating}
          className="btn btn-secondary px-3 h-touch min-h-touch"
          aria-label="Use my location"
          title="Use current location"
        >
          {isValidating ? '📍' : '📍'}
        </button>

        <button
          type="submit"
          disabled={isValidating || !input}
          className="btn btn-primary h-touch min-h-touch"
          aria-label="Search airport"
        >
          Search
        </button>
      </form>

      {error && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}
    </div>
  )
}
