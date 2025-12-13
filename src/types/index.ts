export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  timestamp: string;
  source?: string;
  cached?: boolean;
}

export interface MetarData {
  raw: string;
  icao: string;
  temperature?: number;
  dewpoint?: number;
  windSpeed?: number;
  windDirection?: number;
  visibility?: number;
  flightCategory?: string;
  altimeter?: number;
  rawComponents?: Record<string, unknown>;
}

export interface TafData {
  raw: string;
  icao: string;
  validFrom?: string;
  validTo?: string;
  forecasts?: Array<{
    timeFrom: string;
    timeTo: string;
    weatherGroup?: string;
    validity?: string;
    text?: string;
  }>;
}

export interface WeatherData {
  metar?: MetarData;
  taf?: TafData;
  forecast?: {
    location: string;
    current?: Record<string, unknown>;
    hourly?: Array<Record<string, unknown>>;
    daily?: Array<Record<string, unknown>>;
  };
}

export interface FlightData {
  icao24: string;
  callsign?: string;
  latitude?: number;
  longitude?: number;
  altitude?: number;
  velocity?: number;
  trueTrack?: number;
  verticalRate?: number;
  onGround?: boolean;
  sensors?: string[];
  geoAltitude?: number;
  lastContact?: number;
  lastPositionUpdate?: number;
  squawk?: string;
  source?: 'opensky' | 'adsb-lol' | 'adsb-exchange';
}

export interface AirportData {
  icao: string;
  iata?: string;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  countryCode?: string;
  type?: string;
  runways?: Array<{
    number: string;
    length?: number;
    width?: number;
  }>;
}

export interface NormalizedResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
  source: string;
  cached?: boolean;
}
