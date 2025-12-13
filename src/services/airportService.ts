import { httpClient } from '@/services/httpClient.js';
import { getCached, setCached } from '@/redis/cache.js';
import logger from '@/logger/index.js';
import { AirportData } from '@/types/index.js';

const OURAIRPORTS_URL = 'https://ourairports.com/data';

// In-memory cache for airport data
let airportCache: Map<string, AirportData> = new Map();
let allAirports: AirportData[] | null = null;

export async function initializeAirportCache(): Promise<void> {
  try {
    // Try to load from Redis first
    const cached = await getCached<AirportData[]>('airports:all');
    if (cached) {
      allAirports = cached;
      airportCache = new Map(cached.map((a) => [a.icao, a]));
      logger.info({ count: cached.length }, 'Airport cache loaded from Redis');
      return;
    }

    // Fetch from ourairports
    logger.info('Fetching airport data from ourairports.com');
    const airports = await fetchAirportData();

    if (airports.length > 0) {
      allAirports = airports;
      airportCache = new Map(airports.map((a) => [a.icao, a]));

      // Store in Redis for persistence
      await setCached('airports:all', airports, { ttl: 86400 }); // 24 hours
      logger.info({ count: airports.length }, 'Airport data cached');
    }
  } catch (error) {
    logger.error({ error }, 'Failed to initialize airport cache');
    // Continue with empty cache - searches will still work for other data sources
  }
}

export async function searchAirports(query: string): Promise<AirportData[]> {
  const searchTerm = query.toUpperCase();

  // Search in-memory cache first
  const results: AirportData[] = [];

  for (const airport of airportCache.values()) {
    if (
      airport.icao.startsWith(searchTerm) ||
      airport.iata?.startsWith(searchTerm) ||
      airport.name.toUpperCase().includes(searchTerm)
    ) {
      results.push(airport);
    }

    if (results.length >= 10) break;
  }

  return results.sort((a, b) => a.icao.localeCompare(b.icao));
}

export async function getAirportByCode(code: string): Promise<AirportData | null> {
  const upperCode = code.toUpperCase();

  // Check in-memory cache
  const cached = airportCache.get(upperCode);
  if (cached) {
    return cached;
  }

  // Check IATA codes
  for (const airport of airportCache.values()) {
    if (airport.iata === upperCode) {
      return airport;
    }
  }

  // Try to fetch if not cached
  try {
    const airport = await fetchAirportByCode(upperCode);
    if (airport) {
      airportCache.set(airport.icao, airport);
      return airport;
    }
  } catch (error) {
    logger.debug({ error, code: upperCode }, 'Failed to fetch airport data');
  }

  return null;
}

export async function getNearbyAirports(
  latitude: number,
  longitude: number,
  radiusKm: number = 50
): Promise<AirportData[]> {
  if (!allAirports) {
    return [];
  }

  const nearby: AirportData[] = [];

  for (const airport of allAirports) {
    const distance = calculateDistance(latitude, longitude, airport.latitude, airport.longitude);
    if (distance <= radiusKm) {
      nearby.push(airport);
    }
  }

  // Sort by distance
  nearby.sort((a, b) => {
    const distA = calculateDistance(latitude, longitude, a.latitude, a.longitude);
    const distB = calculateDistance(latitude, longitude, b.latitude, b.longitude);
    return distA - distB;
  });

  return nearby.slice(0, 10); // Return top 10 nearest
}

async function fetchAirportData(): Promise<AirportData[]> {
  try {
    // Fetch CSV data from ourairports
    const csvUrl = `${OURAIRPORTS_URL}/airports.csv`;
    const response = await httpClient.get(csvUrl);

    const airports = parseAirportsCsv(response as string);
    return airports;
  } catch (error) {
    logger.error({ error }, 'Failed to fetch airport data from ourairports');
    return [];
  }
}

async function fetchAirportByCode(code: string): Promise<AirportData | null> {
  try {
    // Try fetching individual airport data
    const response = await httpClient.get(`${OURAIRPORTS_URL}/airport/${code}.json`);
    return parseAirportJson(response as Record<string, unknown>);
  } catch (error) {
    logger.debug({ error, code }, 'Airport not found in ourairports');
    return null;
  }
}

function parseAirportsCsv(csvData: string): AirportData[] {
  const lines = csvData.split('\n');
  const airports: AirportData[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const [, ident, name, , latitude, longitude, , elevation, countryCode, type] =
      line.split(',').map((s) => s.trim().replace(/^["']|["']$/g, ''));

    if (!ident || !latitude || !longitude) continue;

    const airport: AirportData = {
      icao: ident,
      name: name || ident,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      elevation: elevation ? parseInt(elevation, 10) : undefined,
      countryCode: countryCode || undefined,
      type: type || undefined,
    };

    airports.push(airport);
  }

  return airports;
}

function parseAirportJson(data: Record<string, unknown>): AirportData | null {
  try {
    return {
      icao: (data.icao || data.ident) as string,
      iata: data.iata as string | undefined,
      name: data.name as string,
      latitude: data.latitude as number,
      longitude: data.longitude as number,
      elevation: data.elevation_ft as number | undefined,
      countryCode: (data.iso_country as string) || undefined,
      type: data.type as string | undefined,
    };
  } catch (error) {
    logger.debug({ error }, 'Failed to parse airport JSON');
    return null;
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}
