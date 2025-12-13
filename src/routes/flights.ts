import { Router, Request, Response } from 'express';
import { getFlightsByBbox, getFlightByCallsign } from '@/services/flightsService.js';
import { flightsRateLimiter } from '@/middleware/rateLimiter.js';
import { asyncHandler, ApiErrorHandler } from '@/middleware/errorHandler.js';
import { ApiResponse, FlightData } from '@/types/index.js';

const router = Router();

/**
 * GET /flights/bbox
 * Get flights in a bounding box
 * Query params: latMin, latMax, lonMin, lonMax, sources (comma-separated)
 */
router.get(
  '/bbox',
  flightsRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { latMin, latMax, lonMin, lonMax, sources } = req.query;

    // Validate required parameters
    if (!latMin || !latMax || !lonMin || !lonMax) {
      throw new ApiErrorHandler(
        'Missing required bbox parameters: latMin, latMax, lonMin, lonMax',
        400,
        'MISSING_PARAMS'
      );
    }

    const latMinNum = parseFloat(latMin as string);
    const latMaxNum = parseFloat(latMax as string);
    const lonMinNum = parseFloat(lonMin as string);
    const lonMaxNum = parseFloat(lonMax as string);

    // Validate coordinate values
    if (
      isNaN(latMinNum) ||
      isNaN(latMaxNum) ||
      isNaN(lonMinNum) ||
      isNaN(lonMaxNum)
    ) {
      throw new ApiErrorHandler('Invalid bbox coordinates', 400, 'INVALID_COORDS');
    }

    if (latMinNum > latMaxNum || lonMinNum > lonMaxNum) {
      throw new ApiErrorHandler('Invalid bbox: min must be less than max', 400, 'INVALID_BBOX');
    }

    const sourceList = sources
      ? (sources as string).split(',').map((s) => s.trim().toLowerCase())
      : undefined;

    const flights = await getFlightsByBbox(latMinNum, latMaxNum, lonMinNum, lonMaxNum, sourceList);

    const response: ApiResponse<FlightData[]> = {
      success: true,
      data: flights,
      timestamp: new Date().toISOString(),
      source: 'OpenSky/ADSB.lol/ADS-B Exchange',
    };

    res.json(response);
  })
);

/**
 * GET /flights/callsign/:callsign
 * Get flights by callsign
 */
router.get(
  '/callsign/:callsign',
  flightsRateLimiter,
  asyncHandler(async (req: Request, res: Response) => {
    const { callsign } = req.params;

    if (!callsign || callsign.length === 0) {
      throw new ApiErrorHandler('Callsign is required', 400, 'MISSING_PARAM');
    }

    const flights = await getFlightByCallsign(callsign.toUpperCase());

    const response: ApiResponse<FlightData[]> = {
      success: true,
      data: flights,
      timestamp: new Date().toISOString(),
      source: 'OpenSky',
    };

    res.json(response);
  })
);

export default router;
