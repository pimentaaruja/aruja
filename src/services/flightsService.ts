import { httpClient } from '@/services/httpClient.js';
import { getCached, setCached } from '@/redis/cache.js';
import { config } from '@/config/index.js';
import logger from '@/logger/index.js';
import { FlightData } from '@/types/index.js';

const OPENSKY_API = 'https://opensky-network.org/api';
const ADSB_LOL_API = 'https://api.adsb.lol/api/0';
const ADSB_EXCHANGE_API = 'https://globe.adsbexchange.com/api/v2';

export async function getFlightsByBbox(
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number,
  sources?: string[]
): Promise<FlightData[]> {
  const cacheKey = `flights:bbox:${latMin}:${latMax}:${lonMin}:${lonMax}`;

  try {
    // Try cache first
    const cached = await getCached<FlightData[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const flights: FlightData[] = [];

    // Fetch from OpenSky
    if (!sources || sources.includes('opensky')) {
      try {
        const openSkyFlights = await getOpenSkyFlights(latMin, latMax, lonMin, lonMax);
        flights.push(...openSkyFlights);
      } catch (error) {
        logger.warn({ error }, 'Failed to fetch flights from OpenSky');
      }
    }

    // Fetch from ADSB.lol
    if (!sources || sources.includes('adsb-lol')) {
      try {
        const adsbLolFlights = await getAdsbLolFlights(latMin, latMax, lonMin, lonMax);
        flights.push(...adsbLolFlights);
      } catch (error) {
        logger.warn({ error }, 'Failed to fetch flights from ADSB.lol');
      }
    }

    // Fetch from ADS-B Exchange
    if (!sources || sources.includes('adsb-exchange')) {
      try {
        const adsbExchangeFlights = await getAdsbExchangeFlights(latMin, latMax, lonMin, lonMax);
        flights.push(...adsbExchangeFlights);
      } catch (error) {
        logger.warn({ error }, 'Failed to fetch flights from ADS-B Exchange');
      }
    }

    // Remove duplicates based on icao24
    const uniqueFlights = Array.from(new Map(flights.map((f) => [f.icao24, f])).values());

    await setCached(cacheKey, uniqueFlights, { ttl: 60 }); // 1 minute
    logger.info({ count: uniqueFlights.length }, 'Flights fetched and cached');

    return uniqueFlights;
  } catch (error) {
    logger.error({ error }, 'Failed to fetch flights');
    return [];
  }
}

export async function getFlightByCallsign(callsign: string, sources?: string[]): Promise<FlightData[]> {
  const cacheKey = `flights:callsign:${callsign}`;

  try {
    // Try cache first
    const cached = await getCached<FlightData[]>(cacheKey);
    if (cached) {
      return cached;
    }

    const flights: FlightData[] = [];

    // Fetch from OpenSky
    if (!sources || sources.includes('opensky')) {
      try {
        const openSkyFlights = await getOpenSkyFlightsByCallsign(callsign);
        flights.push(...openSkyFlights);
      } catch (error) {
        logger.warn({ error, callsign }, 'Failed to fetch flight from OpenSky');
      }
    }

    await setCached(cacheKey, flights, { ttl: 60 }); // 1 minute
    logger.info({ callsign, count: flights.length }, 'Flight by callsign fetched and cached');

    return flights;
  } catch (error) {
    logger.error({ error, callsign }, 'Failed to fetch flight by callsign');
    return [];
  }
}

async function getOpenSkyFlights(
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number
): Promise<FlightData[]> {
  const params: Record<string, unknown> = {
    lamin: latMin,
    lamax: latMax,
    lomin: lonMin,
    lomax: lonMax,
  };

  if (config.keys.openskyUsername && config.keys.openskyPassword) {
    params.username = config.keys.openskyUsername;
    params.password = config.keys.openskyPassword;
  }

  const response = await httpClient.get(`${OPENSKY_API}/states/all`, { params });

  if (!Array.isArray(response) || response.length === 0) {
    return [];
  }

  return response
    .slice(1) // Skip header row
    .map((state: unknown[]) => ({
      icao24: state[0] as string,
      callsign: (state[1] as string)?.trim() || undefined,
      latitude: state[6] as number,
      longitude: state[5] as number,
      altitude: state[7] as number,
      velocity: state[9] as number,
      trueTrack: state[10] as number,
      verticalRate: state[11] as number,
      onGround: state[8] as boolean,
      lastContact: state[4] as number,
      source: 'opensky' as const,
    }))
    .filter((f) => f.latitude && f.longitude);
}

async function getOpenSkyFlightsByCallsign(callsign: string): Promise<FlightData[]> {
  const params: Record<string, unknown> = {
    callsign: callsign.toUpperCase(),
  };

  if (config.keys.openskyUsername && config.keys.openskyPassword) {
    params.username = config.keys.openskyUsername;
    params.password = config.keys.openskyPassword;
  }

  const response = await httpClient.get(`${OPENSKY_API}/states/all`, { params });

  if (!Array.isArray(response) || response.length === 0) {
    return [];
  }

  return (response as unknown[])
    .slice(1)
    .map((state: unknown) => {
      const s = state as unknown[];
      return {
        icao24: String(s[0]),
        callsign: String(s[1]).trim() || undefined,
        latitude: Number(s[6]),
        longitude: Number(s[5]),
        altitude: Number(s[7]),
        velocity: Number(s[9]),
        trueTrack: Number(s[10]),
        verticalRate: Number(s[11]),
        onGround: Boolean(s[8]),
        lastContact: Number(s[4]),
        source: 'opensky' as const,
      };
    })
    .filter((f) => f.latitude && f.longitude);
}

async function getAdsbLolFlights(
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number
): Promise<FlightData[]> {
  const response = await httpClient.get(`${ADSB_LOL_API}/aircraft/json`);

  if (!Array.isArray(response)) {
    return [];
  }

  return (response as unknown[])
    .filter((a: unknown) => {
      const aircraft = a as Record<string, unknown>;
      return (
        aircraft.lat &&
        aircraft.lon &&
        (aircraft.lat as number) >= latMin &&
        (aircraft.lat as number) <= latMax &&
        (aircraft.lon as number) >= lonMin &&
        (aircraft.lon as number) <= lonMax
      );
    })
    .map((a: unknown) => {
      const aircraft = a as Record<string, unknown>;
      return {
        icao24: String(aircraft.hex),
        callsign: (aircraft.flight as string | undefined)?.trim(),
        latitude: Number(aircraft.lat),
        longitude: Number(aircraft.lon),
        altitude: Number(aircraft.alt_baro || aircraft.alt_geom),
        velocity: Number(aircraft.gs),
        trueTrack: Number(aircraft.track),
        verticalRate: Number(aircraft.baro_rate),
        onGround: aircraft.ground === true,
        lastContact: Number(aircraft.seen_pos),
        geoAltitude: Number(aircraft.alt_geom),
        source: 'adsb-lol' as const,
      };
    });
}

async function getAdsbExchangeFlights(
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number
): Promise<FlightData[]> {
  try {
    const response = await httpClient.get(`${ADSB_EXCHANGE_API}/aircraft/json`);

    if (!Array.isArray(response)) {
      return [];
    }

    return (response as unknown[])
      .filter((a: unknown) => {
        const aircraft = a as Record<string, unknown>;
        return (
          aircraft.lat &&
          aircraft.lon &&
          (aircraft.lat as number) >= latMin &&
          (aircraft.lat as number) <= latMax &&
          (aircraft.lon as number) >= lonMin &&
          (aircraft.lon as number) <= lonMax
        );
      })
      .map((a: unknown) => {
        const aircraft = a as Record<string, unknown>;
        return {
          icao24: String(aircraft.hex),
          callsign: (aircraft.flight as string | undefined)?.trim(),
          latitude: Number(aircraft.lat),
          longitude: Number(aircraft.lon),
          altitude: Number(aircraft.alt_baro || aircraft.alt_geom),
          velocity: Number(aircraft.gs),
          trueTrack: Number(aircraft.track),
          verticalRate: Number(aircraft.baro_rate),
          onGround: aircraft.ground === true,
          lastContact: Number(aircraft.seen_pos),
          geoAltitude: Number(aircraft.alt_geom),
          source: 'adsb-exchange' as const,
        };
      });
  } catch (error) {
    logger.warn({ error }, 'ADS-B Exchange API unavailable, falling back gracefully');
    return [];
  }
}
