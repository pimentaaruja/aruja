import { bearingDegrees, destinationPoint, haversineDistanceNm } from '@/utils/geo'

describe('geo utils', () => {
  test('haversineDistanceNm returns ~0 for same point', () => {
    expect(haversineDistanceNm(40, -73, 40, -73)).toBeCloseTo(0, 5)
  })

  test('bearingDegrees computes correct quadrant', () => {
    const b = bearingDegrees(40, -74, 41, -73)
    expect(b).toBeGreaterThan(0)
    expect(b).toBeLessThan(90)
  })

  test('destinationPoint at 200NM roughly matches expected distance', () => {
    const start = { lat: 40.6413, lon: -73.7781 } // KJFK
    const dest = destinationPoint(start.lat, start.lon, 90, 200)
    const d = haversineDistanceNm(start.lat, start.lon, dest.latitude, dest.longitude)
    expect(d).toBeCloseTo(200, 1)
  })
})
