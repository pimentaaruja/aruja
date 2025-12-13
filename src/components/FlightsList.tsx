import React, { useState, useMemo } from 'react'
import { Flight, FilterState } from '@/types'

interface FlightsListProps {
  flights: Flight[]
  loading?: boolean
  onFlightSelect?: (flight: Flight) => void
}

export function FlightsList({ flights, loading, onFlightSelect }: FlightsListProps) {
  const [sortBy, setSortBy] = useState<'altitude' | 'speed' | 'callsign'>('altitude')
  const [sortAsc, setSortAsc] = useState(false)
  const [filterAirlines, setFilterAirlines] = useState<string[]>([])
  const [searchQuery, setSearchQuery] = useState('')

  // Get unique airlines
  const airlines = useMemo(
    () => [...new Set(flights.map((f) => f.airline))].sort(),
    [flights]
  )

  // Filter and sort flights
  const displayFlights = useMemo(() => {
    let result = [...flights]

    // Filter by airline
    if (filterAirlines.length > 0) {
      result = result.filter((f) => filterAirlines.includes(f.airline))
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (f) =>
          f.callsign.toLowerCase().includes(query) ||
          f.airline.toLowerCase().includes(query) ||
          f.departure.toLowerCase().includes(query) ||
          f.arrival.toLowerCase().includes(query)
      )
    }

    // Sort
    result.sort((a, b) => {
      let aVal: number | string
      let bVal: number | string

      switch (sortBy) {
        case 'altitude':
          aVal = a.altitude
          bVal = b.altitude
          break
        case 'speed':
          aVal = a.speed
          bVal = b.speed
          break
        case 'callsign':
          aVal = a.callsign
          bVal = b.callsign
          break
      }

      if (typeof aVal === 'string') {
        return sortAsc ? aVal.localeCompare(bVal as string) : (bVal as string).localeCompare(aVal)
      }

      return sortAsc ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number)
    })

    return result
  }, [flights, sortBy, sortAsc, filterAirlines, searchQuery])

  if (loading) {
    return <FlightsListSkeleton />
  }

  return (
    <div className="card p-4 md:p-6 space-y-4">
      <h2 className="text-xl font-bold text-aviation-darkblue">Nearby Flights</h2>

      {/* Filters */}
      <div className="space-y-3">
        <input
          type="text"
          placeholder="Search by callsign, airline, or route..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="input text-sm"
          aria-label="Search flights"
        />

        {airlines.length > 0 && (
          <div>
            <label className="label">Filter by Airline</label>
            <div className="flex flex-wrap gap-2">
              {airlines.map((airline) => (
                <button
                  key={airline}
                  onClick={() =>
                    setFilterAirlines((prev) =>
                      prev.includes(airline)
                        ? prev.filter((a) => a !== airline)
                        : [...prev, airline]
                    )
                  }
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    filterAirlines.includes(airline)
                      ? 'bg-aviation-darkblue text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  aria-pressed={filterAirlines.includes(airline)}
                >
                  {airline}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Results info */}
      <div className="text-sm text-gray-600">
        Showing {displayFlights.length} of {flights.length} flight{flights.length !== 1 ? 's' : ''}
      </div>

      {displayFlights.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-500">No flights found</p>
        </div>
      ) : (
        /* Desktop: Table view */
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-3 font-semibold text-gray-700">
                    <button
                      onClick={() => {
                        setSortBy('callsign')
                        setSortAsc(sortBy === 'callsign' ? !sortAsc : false)
                      }}
                      className="hover:text-aviation-darkblue transition-colors flex items-center gap-1"
                    >
                      Callsign
                      {sortBy === 'callsign' && (sortAsc ? ' ▲' : ' ▼')}
                    </button>
                  </th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700">Airline</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700">Aircraft</th>
                  <th className="text-left py-3 px-3 font-semibold text-gray-700">Route</th>
                  <th className="text-right py-3 px-3 font-semibold text-gray-700">
                    <button
                      onClick={() => {
                        setSortBy('altitude')
                        setSortAsc(sortBy === 'altitude' ? !sortAsc : false)
                      }}
                      className="hover:text-aviation-darkblue transition-colors flex items-center gap-1 ml-auto"
                    >
                      Altitude
                      {sortBy === 'altitude' && (sortAsc ? ' ▲' : ' ▼')}
                    </button>
                  </th>
                  <th className="text-right py-3 px-3 font-semibold text-gray-700">
                    <button
                      onClick={() => {
                        setSortBy('speed')
                        setSortAsc(sortBy === 'speed' ? !sortAsc : false)
                      }}
                      className="hover:text-aviation-darkblue transition-colors flex items-center gap-1 ml-auto"
                    >
                      Speed
                      {sortBy === 'speed' && (sortAsc ? ' ▲' : ' ▼')}
                    </button>
                  </th>
                  <th className="text-right py-3 px-3 font-semibold text-gray-700">Heading</th>
                  <th className="text-center py-3 px-3 font-semibold text-gray-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {displayFlights.map((flight) => (
                  <tr
                    key={flight.callsign}
                    onClick={() => onFlightSelect?.(flight)}
                    className="border-b border-gray-100 hover:bg-blue-50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3 font-semibold text-aviation-darkblue">{flight.callsign}</td>
                    <td className="py-3 px-3 text-gray-700">{flight.airline}</td>
                    <td className="py-3 px-3 text-gray-700">{flight.aircraftType}</td>
                    <td className="py-3 px-3 text-gray-700">
                      {flight.departure} → {flight.arrival}
                    </td>
                    <td className="py-3 px-3 text-right text-gray-900 font-medium">
                      {(flight.altitude * 100).toLocaleString()} ft
                    </td>
                    <td className="py-3 px-3 text-right text-gray-900 font-medium">
                      {flight.speed} kt
                    </td>
                    <td className="py-3 px-3 text-right text-gray-700">
                      {flight.heading}°
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
                          flight.status
                        )}`}
                      >
                        {flight.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile: Card view */}
          <div className="md:hidden space-y-3">
            {displayFlights.map((flight) => (
              <div
                key={flight.callsign}
                onClick={() => onFlightSelect?.(flight)}
                className="bg-gray-50 p-4 rounded-lg border border-gray-200 cursor-pointer hover:bg-blue-50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <p className="font-bold text-aviation-darkblue text-lg">{flight.callsign}</p>
                    <p className="text-sm text-gray-600">{flight.airline}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusColor(
                      flight.status
                    )}`}
                  >
                    {flight.status.toUpperCase()}
                  </span>
                </div>

                <p className="text-sm text-gray-700 mb-3">
                  {flight.departure} → {flight.arrival}
                </p>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-gray-600">Altitude</p>
                    <p className="font-semibold text-aviation-darkblue">
                      {(flight.altitude * 100).toLocaleString()} ft
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Speed</p>
                    <p className="font-semibold text-aviation-darkblue">{flight.speed} kt</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Heading</p>
                    <p className="font-semibold text-aviation-darkblue">{flight.heading}°</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Aircraft</p>
                    <p className="font-semibold text-gray-700">{flight.aircraftType}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    scheduled: 'bg-blue-100 text-blue-800',
    boarding: 'bg-yellow-100 text-yellow-800',
    'departed': 'bg-green-100 text-green-800',
    'in-flight': 'bg-green-100 text-green-800',
    landed: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

function FlightsListSkeleton() {
  return (
    <div className="card p-4 md:p-6 space-y-4">
      <div className="h-6 w-32 skeleton"></div>
      <div className="space-y-2">
        <div className="h-10 skeleton rounded-lg"></div>
        <div className="flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-8 w-24 skeleton rounded-full"></div>
          ))}
        </div>
      </div>

      <div className="hidden md:block space-y-2">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-12 skeleton rounded-lg"></div>
        ))}
      </div>

      <div className="md:hidden space-y-2">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 skeleton rounded-lg"></div>
        ))}
      </div>
    </div>
  )
}
