import React, { useEffect, useRef, useState, useCallback } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import MarkerClusterGroup from 'leaflet.markercluster'
import { Flight, AirportData } from '@/types'
import { mapService } from '@/services/mapService'
import { MapControls, MapControlsState } from './MapControls'

interface FlightMapProps {
  airport: AirportData | null
  flights: Flight[]
  loading?: boolean
  onFlightSelect?: (flight: Flight) => void
}

interface PositionHistory {
  [callsign: string]: [number, number][]
}

export function FlightMap({ airport, flights, loading = false, onFlightSelect }: FlightMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const clusterGroup = useRef<MarkerClusterGroup | null>(null)
  const positionHistory = useRef<PositionHistory>({})

  const [controlsState, setControlsState] = useState<MapControlsState>({
    showFlightTracks: false,
    showCoverageZone: true,
    showWeatherOverlay: false,
    showIcingLayer: false,
    showPrecipitationLayer: false,
  })

  const [markerCount, setMarkerCount] = useState(0)

  const initializeMap = useCallback(() => {
    if (!mapContainer.current || map.current) return

    const defaultCenter: [number, number] = [51.5074, -0.1278] // Default to London
    const center: [number, number] = airport
      ? [airport.latitude, airport.longitude]
      : defaultCenter

    map.current = L.map(mapContainer.current, {
      center,
      zoom: 7,
      zoomControl: true,
      attributionControl: true,
    })

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
      minZoom: 3,
    }).addTo(map.current)

    // Initialize cluster group
    clusterGroup.current = new MarkerClusterGroup({
      disableClusteringAtZoom: 12,
      maxClusterRadius: 80,
    })
    map.current.addLayer(clusterGroup.current)

    // Set up custom icon for Leaflet markers
    const proto = L.Icon.Default.prototype as unknown as Record<string, unknown>
    delete proto._getIconUrl
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.0/images/marker-icon-2x.png',
      iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.0/images/marker-icon.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.0/images/marker-shadow.png',
    })
  }, [airport])

  const handleControlsChange = useCallback((newState: Partial<MapControlsState>) => {
    setControlsState((prev) => ({ ...prev, ...newState }))
  }, [])

  useEffect(() => {
    initializeMap()
  }, [initializeMap])

  // Update airport marker and coverage zone
  useEffect(() => {
    if (!map.current || !airport) return

    const mapInstance = map.current

    // Center map on airport
    mapInstance.setView([airport.latitude, airport.longitude], 7)

    // Clear existing markers before adding airport
    mapService.clearMarkers(false)

    // Add airport marker
    mapService.addAirportMarker(mapInstance, airport)

    // Add/update coverage circle
    if (controlsState.showCoverageZone) {
      mapService.addCoverageCircle(mapInstance, [airport.latitude, airport.longitude], 200)
    } else {
      mapService.clearCoverageCircle()
    }

    return () => {
      // Cleanup is handled by component unmount
    }
  }, [airport, controlsState.showCoverageZone])

  // Handle flight markers
  useEffect(() => {
    if (!map.current || !clusterGroup.current) return

    const mapInstance = map.current
    const cluster = clusterGroup.current
    const currentCallsigns = new Set<string>()
    const existingMarkers = new Set<string>()

    // Get existing marker keys
    mapService.getMarkers().forEach((_, key) => {
      if (key.startsWith('flight-')) {
        existingMarkers.add(key.replace('flight-', ''))
      }
    })

    // Process flights
    flights.forEach((flight) => {
      currentCallsigns.add(flight.callsign)
      const markerKey = `flight-${flight.callsign}`

      if (!existingMarkers.has(flight.callsign)) {
        // Add new marker
        const marker = L.marker([flight.latitude, flight.longitude], {
          icon: mapService.createAircraftIcon(flight.heading, 'airborne'),
          title: flight.callsign,
        })

        const tooltipText = `${flight.callsign}<br>${(flight.altitude * 100).toLocaleString()} ft<br>${flight.speed} kt`
        marker.bindTooltip(tooltipText, { permanent: false, direction: 'top', offset: [0, -10] })

        const popupContent = `
          <div class="font-semibold text-sm">
            <div class="mb-2">${flight.callsign}</div>
            <div class="text-xs text-gray-600 space-y-1">
              <div><span class="font-semibold">Aircraft:</span> ${flight.aircraftType}</div>
              <div><span class="font-semibold">Altitude:</span> ${(flight.altitude * 100).toLocaleString()} ft</div>
              <div><span class="font-semibold">Speed:</span> ${flight.speed} kt</div>
              <div><span class="font-semibold">Heading:</span> ${flight.heading}°</div>
              <div><span class="font-semibold">Route:</span> ${flight.departure} → ${flight.arrival}</div>
              <div><span class="font-semibold">Status:</span> ${flight.status}</div>
            </div>
          </div>
        `

        marker.bindPopup(popupContent, { maxWidth: 250 })

        if (onFlightSelect) {
          marker.on('click', () => {
            onFlightSelect(flight)
          })
        }

        cluster.addLayer(marker)
        mapService.getMarkers().set(markerKey, marker)
      } else {
        // Update existing marker
        const marker = mapService.getMarkers().get(markerKey)
        if (marker) {
          marker.setLatLng([flight.latitude, flight.longitude])
          marker.setIcon(mapService.createAircraftIcon(flight.heading, 'airborne'))
        }
      }

      // Update position history for tracks
      if (controlsState.showFlightTracks) {
        if (!positionHistory.current[flight.callsign]) {
          positionHistory.current[flight.callsign] = []
        }

        const history = positionHistory.current[flight.callsign]
        history.push([flight.latitude, flight.longitude])

        // Keep only last 5 minutes of data (10 points at 30s intervals)
        if (history.length > 10) {
          history.shift()
        }

        mapService.addFlightTrack(mapInstance, flight.callsign, history)
      }
    })

    // Remove flights that are no longer in the data
    existingMarkers.forEach((callsign) => {
      if (!currentCallsigns.has(callsign)) {
        const markerKey = `flight-${callsign}`
        const marker = mapService.getMarkers().get(markerKey)
        if (marker) {
          cluster.removeLayer(marker)
        }
        mapService.removeMarker(markerKey)

        if (controlsState.showFlightTracks) {
          mapService.removeRoute(callsign)
          delete positionHistory.current[callsign]
        }
      }
    })

    setMarkerCount(currentCallsigns.size)
  }, [flights, onFlightSelect, controlsState.showFlightTracks])

  // Handle flight tracks toggle
  useEffect(() => {
    if (!controlsState.showFlightTracks) {
      mapService.clearRoutes()
      positionHistory.current = {}
    }
  }, [controlsState.showFlightTracks])

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-full w-full">
      {/* Map Container */}
      <div className="flex-1 relative rounded-lg overflow-hidden shadow-lg min-h-96 lg:min-h-screen">
        <div ref={mapContainer} className="w-full h-full bg-gray-100" />
        {loading && (
          <div className="absolute top-4 right-4 bg-blue-500 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
            <span className="inline-block w-2 h-2 bg-white rounded-full animate-pulse"></span>
            Updating positions...
          </div>
        )}
      </div>

      {/* Controls Sidebar */}
      <div className="w-full lg:w-64 lg:h-screen lg:overflow-y-auto p-4 lg:p-0">
        <MapControls
          state={controlsState}
          onStateChange={handleControlsChange}
          markerCount={markerCount}
          loading={loading}
        />
      </div>
    </div>
  )
}
