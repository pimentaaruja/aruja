import L from 'leaflet'
import { Flight, AirportData } from '@/types'

export interface MarkerData {
  id: string
  type: 'aircraft' | 'airport'
  data: Flight | AirportData
}

export class MapService {
  private markers: Map<string, L.Marker> = new Map()
  private routes: Map<string, L.Polyline> = new Map()
  private coverageCircle: L.Circle | null = null

  createAircraftIcon(heading: number, state: 'airborne' | 'ground' | 'emergency' = 'airborne'): L.Icon {
    const colors: Record<string, string> = {
      airborne: '#2563eb',
      ground: '#9ca3af',
      emergency: '#ef4444',
    }

    const color = colors[state]

    const svg = `
      <svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(${heading} 12 12)">
          <polygon points="12,2 22,22 12,18 2,22" fill="${color}" stroke="white" stroke-width="1"/>
        </g>
      </svg>
    `

    return L.icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(svg)}`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
      popupAnchor: [0, -12],
    })
  }

  createAirportIcon(): L.Icon {
    const svg = `
      <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
        <circle cx="16" cy="16" r="14" fill="#dc2626" stroke="white" stroke-width="2"/>
        <text x="16" y="21" text-anchor="middle" font-size="10" font-weight="bold" fill="white">✈</text>
      </svg>
    `

    return L.icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(svg)}`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16],
    })
  }

  addAircraftMarker(
    map: L.Map,
    flight: Flight,
    markerKey: string,
    onMarkerClick?: (flight: Flight) => void
  ): L.Marker {
    const state = flight.status === 'in-flight' ? 'airborne' : flight.status === 'landed' ? 'ground' : 'airborne'
    const icon = this.createAircraftIcon(flight.heading, state)

    const marker = L.marker([flight.latitude, flight.longitude], {
      icon,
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

    if (onMarkerClick) {
      marker.on('click', () => {
        onMarkerClick(flight)
      })
    }

    marker.addTo(map)
    this.markers.set(markerKey, marker)

    return marker
  }

  addAirportMarker(map: L.Map, airport: AirportData): L.Marker {
    const icon = this.createAirportIcon()

    const marker = L.marker([airport.latitude, airport.longitude], {
      icon,
      title: airport.icao,
      zIndexOffset: 1000,
    })

    const popupContent = `
      <div class="font-semibold text-sm">
        <div class="mb-2">${airport.name}</div>
        <div class="text-xs text-gray-600 space-y-1">
          <div><span class="font-semibold">ICAO:</span> ${airport.icao}</div>
          <div><span class="font-semibold">IATA:</span> ${airport.iata}</div>
          <div><span class="font-semibold">Elevation:</span> ${airport.elevation} ft</div>
          <div><span class="font-semibold">Location:</span> ${airport.city}, ${airport.country}</div>
        </div>
      </div>
    `

    marker.bindPopup(popupContent, { maxWidth: 250 })
    marker.addTo(map)

    return marker
  }

  addCoverageCircle(map: L.Map, center: [number, number], radiusKm: number = 200): L.Circle {
    const radiusM = radiusKm * 1000

    if (this.coverageCircle) {
      this.coverageCircle.remove()
    }

    this.coverageCircle = L.circle(center, {
      radius: radiusM,
      color: '#dc2626',
      weight: 2,
      opacity: 0.5,
      fill: true,
      fillColor: '#fecaca',
      fillOpacity: 0.1,
    }).addTo(map)

    return this.coverageCircle
  }

  addFlightTrack(map: L.Map, flightKey: string, positions: [number, number][]): L.Polyline {
    if (positions.length < 2) {
      return L.polyline(positions, { color: '#2563eb', weight: 2, opacity: 0.6 })
    }

    if (this.routes.has(flightKey)) {
      this.routes.get(flightKey)?.remove()
    }

    const polyline = L.polyline(positions, {
      color: '#2563eb',
      weight: 2,
      opacity: 0.6,
      dashArray: '5, 5',
    }).addTo(map)

    this.routes.set(flightKey, polyline)
    return polyline
  }

  updateAircraftMarker(map: L.Map, flight: Flight, markerKey: string, onMarkerClick?: (flight: Flight) => void): void {
    const existing = this.markers.get(markerKey)

    if (existing) {
      existing.setLatLng([flight.latitude, flight.longitude])

      const state = flight.status === 'in-flight' ? 'airborne' : flight.status === 'landed' ? 'ground' : 'airborne'
      existing.setIcon(this.createAircraftIcon(flight.heading, state))
    } else {
      this.addAircraftMarker(map, flight, markerKey, onMarkerClick)
    }
  }

  removeMarker(markerKey: string): void {
    const marker = this.markers.get(markerKey)
    if (marker) {
      marker.remove()
      this.markers.delete(markerKey)
    }
  }

  removeRoute(flightKey: string): void {
    const route = this.routes.get(flightKey)
    if (route) {
      route.remove()
      this.routes.delete(flightKey)
    }
  }

  clearMarkers(excludeAirport?: boolean): void {
    this.markers.forEach((marker) => {
      if (excludeAirport && marker.options.zIndexOffset === 1000) {
        return
      }
      marker.remove()
    })

    if (!excludeAirport) {
      this.markers.clear()
    } else {
      const toDelete: string[] = []
      this.markers.forEach((marker, key) => {
        if (marker.options.zIndexOffset !== 1000) {
          toDelete.push(key)
        }
      })
      toDelete.forEach((key) => this.markers.delete(key))
    }
  }

  clearRoutes(): void {
    this.routes.forEach((route) => route.remove())
    this.routes.clear()
  }

  clearCoverageCircle(): void {
    if (this.coverageCircle) {
      this.coverageCircle.remove()
      this.coverageCircle = null
    }
  }

  getMarkerCount(): number {
    return this.markers.size
  }

  getMarkers(): Map<string, L.Marker> {
    return this.markers
  }
}

export const mapService = new MapService()
