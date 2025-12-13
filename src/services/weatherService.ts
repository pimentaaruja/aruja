import { httpClient } from '@/services/httpClient.js';
import { getCached, setCached } from '@/redis/cache.js';
import logger from '@/logger/index.js';
import { MetarData, TafData, WeatherData } from '@/types/index.js';
import { parseMetar, parseTaf } from '@/utils/metarParser.js';

const NOAA_METAR_URL = 'https://www.aviationweather.gov/adds/dataserver_current/httpplugin';
const BRIGHT_SKY_URL = 'https://api.brightsky.dev';

export async function getMetar(icao: string): Promise<MetarData | null> {
  const cacheKey = `metar:${icao.toUpperCase()}`;

  try {
    // Try cache first
    const cached = await getCached<MetarData>(cacheKey);
    if (cached) {
      return cached;
    }

    // Fetch from NOAA
    const params = {
      request_type: 'retrieve',
      dataSource: 'metars',
      format: 'xml',
      hoursBeforeNow: 2,
      mostRecentForEachStation: 'true',
      stationString: icao.toUpperCase(),
    };

    const response = await httpClient.get(NOAA_METAR_URL, { params });
    const metarText = extractMetarFromXml(response);

    if (metarText) {
      const parsed = parseMetar(metarText);
      await setCached(cacheKey, parsed, { ttl: 1800 }); // 30 minutes
      logger.info({ icao }, 'METAR fetched and cached');
      return parsed;
    }

    return null;
  } catch (error) {
    logger.error({ error, icao }, 'Failed to fetch METAR');
    return null;
  }
}

export async function getTaf(icao: string): Promise<TafData | null> {
  const cacheKey = `taf:${icao.toUpperCase()}`;

  try {
    // Try cache first
    const cached = await getCached<TafData>(cacheKey);
    if (cached) {
      return cached;
    }

    // Fetch from NOAA
    const params = {
      request_type: 'retrieve',
      dataSource: 'tafs',
      format: 'xml',
      hoursBeforeNow: 0,
      mostRecentForEachStation: 'true',
      stationString: icao.toUpperCase(),
    };

    const response = await httpClient.get(NOAA_METAR_URL, { params });
    const tafText = extractTafFromXml(response);

    if (tafText) {
      const parsed = parseTaf(tafText);
      await setCached(cacheKey, parsed, { ttl: 3600 }); // 1 hour
      logger.info({ icao }, 'TAF fetched and cached');
      return parsed;
    }

    return null;
  } catch (error) {
    logger.error({ error, icao }, 'Failed to fetch TAF');
    return null;
  }
}

export async function getForecast(
  latitude: number,
  longitude: number
): Promise<Record<string, unknown> | null> {
  const cacheKey = `forecast:${latitude}:${longitude}`;

  try {
    // Try cache first
    const cached = await getCached<Record<string, unknown>>(cacheKey);
    if (cached) {
      return cached;
    }

    // Fetch from Bright Sky
    const params = {
      lat: latitude,
      lon: longitude,
    };

    const forecast = await httpClient.get(`${BRIGHT_SKY_URL}/weather`, {
      params,
    });
    await setCached(cacheKey, forecast, { ttl: 1800 }); // 30 minutes
    logger.info({ latitude, longitude }, 'Forecast fetched and cached');
    return forecast as Record<string, unknown>;
  } catch (error) {
    logger.error({ error, latitude, longitude }, 'Failed to fetch forecast');
    return null;
  }
}

export async function getWeatherData(icao: string, latitude?: number, longitude?: number): Promise<WeatherData> {
  const weatherData: WeatherData = {};

  // Fetch METAR
  const metar = await getMetar(icao);
  if (metar) {
    weatherData.metar = metar;
  }

  // Fetch TAF
  const taf = await getTaf(icao);
  if (taf) {
    weatherData.taf = taf;
  }

  // Fetch forecast if coordinates provided
  if (latitude && longitude) {
    const forecast = await getForecast(latitude, longitude);
    if (forecast) {
      weatherData.forecast = {
        location: icao,
        ...forecast,
      };
    }
  }

  return weatherData;
}

function extractMetarFromXml(response: unknown): string | null {
  try {
    // This is a simplified extraction - in production, use xml2js
    const xmlStr = JSON.stringify(response);
    const metarMatch = xmlStr.match(/"raw_text"\s*:\s*"([^"]+)"/);
    return metarMatch ? metarMatch[1] : null;
  } catch (error) {
    logger.debug({ error }, 'Failed to extract METAR from XML');
    return null;
  }
}

function extractTafFromXml(response: unknown): string | null {
  try {
    // This is a simplified extraction - in production, use xml2js
    const xmlStr = JSON.stringify(response);
    const tafMatch = xmlStr.match(/"raw_text"\s*:\s*"([^"]+)"/);
    return tafMatch ? tafMatch[1] : null;
  } catch (error) {
    logger.debug({ error }, 'Failed to extract TAF from XML');
    return null;
  }
}
