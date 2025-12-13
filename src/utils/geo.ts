const EARTH_RADIUS_M = 6_371_000
const METERS_PER_NM = 1852

function toRad(deg: number) {
  return (deg * Math.PI) / 180
}

function toDeg(rad: number) {
  return (rad * 180) / Math.PI
}

export function haversineDistanceNm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const φ1 = toRad(lat1)
  const φ2 = toRad(lat2)
  const Δφ = toRad(lat2 - lat1)
  const Δλ = toRad(lon2 - lon1)

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  const meters = EARTH_RADIUS_M * c
  return meters / METERS_PER_NM
}

export function bearingDegrees(lat1: number, lon1: number, lat2: number, lon2: number) {
  const φ1 = toRad(lat1)
  const φ2 = toRad(lat2)
  const λ1 = toRad(lon1)
  const λ2 = toRad(lon2)

  const y = Math.sin(λ2 - λ1) * Math.cos(φ2)
  const x =
    Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(λ2 - λ1)

  const θ = Math.atan2(y, x)
  return (toDeg(θ) + 360) % 360
}

export function destinationPoint(
  lat: number,
  lon: number,
  bearingDeg: number,
  distanceNm: number
) {
  const δ = (distanceNm * METERS_PER_NM) / EARTH_RADIUS_M
  const θ = toRad(bearingDeg)

  const φ1 = toRad(lat)
  const λ1 = toRad(lon)

  const sinφ2 = Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ)
  const φ2 = Math.asin(sinφ2)
  const y = Math.sin(θ) * Math.sin(δ) * Math.cos(φ1)
  const x = Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2)

  const λ2 = λ1 + Math.atan2(y, x)

  return {
    latitude: toDeg(φ2),
    longitude: ((toDeg(λ2) + 540) % 360) - 180,
  }
}
