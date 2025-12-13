import React, { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { AirportData, AirportContextType } from '@/types'

const AirportContext = createContext<AirportContextType | undefined>(undefined)

interface AirportProviderProps {
  children: React.ReactNode
}

export function AirportProvider({ children }: AirportProviderProps) {
  const [selectedAirport, setSelectedAirport] = useState<AirportData | null>(null)
  const [recentAirports, setRecentAirports] = useState<AirportData[]>([])

  // Load recent airports from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('recentAirports')
    if (stored) {
      try {
        setRecentAirports(JSON.parse(stored))
      } catch {
        // Invalid JSON, ignore
      }
    }
  }, [])

  const addRecentAirport = useCallback((airport: AirportData) => {
    setRecentAirports((prev) => {
      // Remove if already exists
      const filtered = prev.filter((a) => a.icao !== airport.icao)
      // Add to front
      const updated = [airport, ...filtered].slice(0, 10) // Keep last 10
      // Save to localStorage
      localStorage.setItem('recentAirports', JSON.stringify(updated))
      return updated
    })
  }, [])

  return (
    <AirportContext.Provider
      value={{
        selectedAirport,
        setSelectedAirport,
        recentAirports,
        addRecentAirport,
      }}
    >
      {children}
    </AirportContext.Provider>
  )
}

export function useAirportContext() {
  const context = useContext(AirportContext)
  if (!context) {
    throw new Error('useAirportContext must be used within AirportProvider')
  }
  return context
}
