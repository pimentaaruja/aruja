export interface AirportData {
  icao: string
  iata: string
  name: string
  latitude: number
  longitude: number
  elevation: number
  city: string
  country: string
}

export interface WeatherData {
  icao: string
  metar: string
  taf: string
  wind: {
    direction: number
    speed: number
    gust?: number
  }
  visibility: number
  temperature: number
  dewpoint: number
  altimeter: number
  conditions: string[]
  alerts: WeatherAlert[]
  timestamp: string
}

export interface WeatherAlert {
  type: 'WIND' | 'VISIBILITY' | 'ICING' | 'TURBULENCE' | 'THUNDERSTORM'
  severity: 'LOW' | 'MEDIUM' | 'HIGH'
  message: string
}

export interface DayForecast {
  day: string
  date: string
  high: number
  low: number
  condition: string
  icon: string
  precipitationPercent: number
  windSpeed: number
  windDirection: number
}

export interface Flight {
  callsign: string
  airline: string
  aircraftType: string
  latitude: number
  longitude: number
  altitude: number
  speed: number
  heading: number
  departure: string
  arrival: string
  status: 'scheduled' | 'boarding' | 'departed' | 'in-flight' | 'landed' | 'cancelled'
  lastUpdate: string
}

export interface AirportContextType {
  selectedAirport: AirportData | null
  setSelectedAirport: (airport: AirportData | null) => void
  recentAirports: AirportData[]
  addRecentAirport: (airport: AirportData) => void
}

export interface FilterState {
  selectedAirlines: string[]
  minAltitude: number
  maxAltitude: number
  searchQuery: string
}
