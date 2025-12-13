import { Router, Request, Response } from 'express';
import {
  searchAirports,
  getAirportByCode,
  getNearbyAirports,
} from '@/services/airportService.js';
import { airportRateLimiter } from '@/middleware/rateLimiter.js';
import { asyncHandler, ApiErrorHandler } from '@/middleware/errorHandler.js';
import { ApiResponse, AirportData } from '@/types/index.js';

const router = Router();

/**
 * GET /airports/search
 * Search for airports by code or name
 * Query param: q (search query)
 */
router.get(
  '/search',
  airportRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { q } = req.query;

    if (!q || typeof q !== 'string' || q.length === 0) {
      throw new ApiErrorHandler('Search query is required', 400, 'MISSING_QUERY');
    }

    if (q.length < 2) {
      throw new ApiErrorHandler('Search query must be at least 2 characters', 400, 'QUERY_TOO_SHORT');
    }

    const airports = await searchAirports(q);

    const response: ApiResponse<AirportData[]> = {
      success: true,
      data: airports,
      timestamp: new Date().toISOString(),
      source: 'OurAirports/Memory Cache',
    };

    res.json(response);
  })
);

/**
 * GET /airports/:code
 * Get airport details by ICAO or IATA code
 */
router.get(
  '/:code',
  airportRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { code } = req.params;

    if (!code || code.length === 0) {
      throw new ApiErrorHandler('Airport code is required', 400, 'MISSING_CODE');
    }

    const airport = await getAirportByCode(code);

    if (!airport) {
      throw new ApiErrorHandler(`Airport not found: ${code}`, 404, 'NOT_FOUND');
    }

    const response: ApiResponse<AirportData> = {
      success: true,
      data: airport,
      timestamp: new Date().toISOString(),
      source: 'OurAirports/Memory Cache',
    };

    res.json(response);
  })
);

/**
 * GET /airports/nearby
 * Get nearby airports
 * Query params: lat, lon, radius (optional, default 50km)
 */
router.get(
  '/nearby',
  airportRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { lat, lon, radius } = req.query;

    if (!lat || !lon) {
      throw new ApiErrorHandler('Latitude and longitude are required', 400, 'MISSING_COORDS');
    }

    const latitude = parseFloat(lat as string);
    const longitude = parseFloat(lon as string);
    const radiusKm = radius ? parseFloat(radius as string) : 50;

    if (isNaN(latitude) || isNaN(longitude) || isNaN(radiusKm)) {
      throw new ApiErrorHandler('Invalid coordinates or radius', 400, 'INVALID_PARAMS');
    }

    const airports = await getNearbyAirports(latitude, longitude, radiusKm);

    const response: ApiResponse<AirportData[]> = {
      success: true,
      data: airports,
      timestamp: new Date().toISOString(),
      source: 'OurAirports/Memory Cache',
    };

    res.json(response);
  })
);

export default router;
