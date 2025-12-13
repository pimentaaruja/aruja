import { Router, Request, Response } from 'express';
import { getWeatherData, getMetar, getTaf } from '@/services/weatherService.js';
import { weatherRateLimiter } from '@/middleware/rateLimiter.js';
import { asyncHandler, ApiErrorHandler } from '@/middleware/errorHandler.js';
import { isValidIcao } from '@/utils/metarParser.js';
import { ApiResponse, WeatherData, MetarData, TafData } from '@/types/index.js';

const router = Router();

/**
 * GET /weather/:icao
 * Get weather data (METAR, TAF, forecast) for an airport
 */
router.get(
  '/:icao',
  weatherRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { icao } = req.params;
    const { lat, lon } = req.query;

    if (!isValidIcao(icao.toUpperCase())) {
      throw new ApiErrorHandler('Invalid ICAO code format', 400, 'INVALID_ICAO');
    }

    const latitude = lat ? parseFloat(lat as string) : undefined;
    const longitude = lon ? parseFloat(lon as string) : undefined;

    if ((lat || lon) && (!latitude || !longitude || isNaN(latitude) || isNaN(longitude))) {
      throw new ApiErrorHandler(
        'Invalid latitude/longitude provided',
        400,
        'INVALID_COORDINATES'
      );
    }

    const weatherData = await getWeatherData(icao.toUpperCase(), latitude, longitude);

    if (!weatherData.metar && !weatherData.taf && !weatherData.forecast) {
      throw new ApiErrorHandler('No weather data found for this airport', 404, 'NOT_FOUND');
    }

    const response: ApiResponse<WeatherData> = {
      success: true,
      data: weatherData,
      timestamp: new Date().toISOString(),
      source: 'NOAA/BrightSky',
    };

    res.json(response);
  })
);

/**
 * GET /weather/metar/:icao
 * Get METAR data for an airport
 */
router.get(
  '/metar/:icao',
  weatherRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { icao } = req.params;

    if (!isValidIcao(icao.toUpperCase())) {
      throw new ApiErrorHandler('Invalid ICAO code format', 400, 'INVALID_ICAO');
    }

    const metar = await getMetar(icao.toUpperCase());

    if (!metar) {
      throw new ApiErrorHandler('METAR data not found', 404, 'NOT_FOUND');
    }

    const response: ApiResponse<MetarData> = {
      success: true,
      data: metar,
      timestamp: new Date().toISOString(),
      source: 'NOAA',
    };

    res.json(response);
  })
);

/**
 * GET /weather/taf/:icao
 * Get TAF data for an airport
 */
router.get(
  '/taf/:icao',
  weatherRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { icao } = req.params;

    if (!isValidIcao(icao.toUpperCase())) {
      throw new ApiErrorHandler('Invalid ICAO code format', 400, 'INVALID_ICAO');
    }

    const taf = await getTaf(icao.toUpperCase());

    if (!taf) {
      throw new ApiErrorHandler('TAF data not found', 404, 'NOT_FOUND');
    }

    const response: ApiResponse<TafData> = {
      success: true,
      data: taf,
      timestamp: new Date().toISOString(),
      source: 'NOAA',
    };

    res.json(response);
  })
);

export default router;
