export interface ParsedMetar {
  icao: string | null
  wind: { direction: number | null; speedKt: number | null; gustKt: number | null }
  visibilityMeters: number | null
  temperatureC: number | null
  dewpointC: number | null
  altimeterInHg: number | null
}

export function normalizeMetar(metar: string) {
  return metar.trim().replace(/\s+/g, ' ').toUpperCase()
}

function parseSignedTemp(token: string) {
  if (!token) return null
  const normalized = token.startsWith('M') ? `-${token.slice(1)}` : token
  const n = Number.parseInt(normalized, 10)
  return Number.isNaN(n) ? null : n
}

export function parseMetar(rawMetar: string): ParsedMetar {
  const metar = normalizeMetar(rawMetar)
  const parts = metar.split(' ').filter(Boolean)

  const icao = parts.length > 0 && /^[A-Z0-9]{4}$/.test(parts[0]) ? parts[0] : null

  let wind: ParsedMetar['wind'] = { direction: null, speedKt: null, gustKt: null }
  let visibilityMeters: number | null = null
  let temperatureC: number | null = null
  let dewpointC: number | null = null
  let altimeterInHg: number | null = null

  for (const token of parts) {
    const windMatch = token.match(/^(\d{3}|VRB)(\d{2,3})(G(\d{2,3}))?KT$/)
    if (windMatch) {
      wind = {
        direction: windMatch[1] === 'VRB' ? null : Number.parseInt(windMatch[1], 10),
        speedKt: Number.parseInt(windMatch[2], 10),
        gustKt: windMatch[4] ? Number.parseInt(windMatch[4], 10) : null,
      }
      continue
    }

    const visSmMatch = token.match(/^(\d+|\d+\/\d+)SM$/)
    if (visSmMatch) {
      const v = visSmMatch[1]
      const miles = v.includes('/')
        ? (() => {
            const [a, b] = v.split('/')
            return Number(a) / Number(b)
          })()
        : Number(v)
      if (!Number.isNaN(miles)) {
        visibilityMeters = Math.round(miles * 1609.34)
      }
      continue
    }

    const visMMatch = token.match(/^\d{4}$/)
    if (visMMatch && visibilityMeters === null) {
      const meters = Number.parseInt(token, 10)
      visibilityMeters = Number.isNaN(meters) ? null : meters
      continue
    }

    const tempMatch = token.match(/^(M?\d{1,2})\/(M?\d{1,2})$/)
    if (tempMatch) {
      temperatureC = parseSignedTemp(tempMatch[1])
      dewpointC = parseSignedTemp(tempMatch[2])
      continue
    }

    const altA = token.match(/^A(\d{4})$/)
    if (altA) {
      const n = Number.parseInt(altA[1], 10)
      altimeterInHg = Number.isNaN(n) ? null : n / 100
      continue
    }

    const altQ = token.match(/^Q(\d{4})$/)
    if (altQ) {
      const hpa = Number.parseInt(altQ[1], 10)
      if (!Number.isNaN(hpa)) {
        altimeterInHg = Number.parseFloat((hpa * 0.02953).toFixed(2))
      }
    }
  }

  return {
    icao,
    wind,
    visibilityMeters,
    temperatureC,
    dewpointC,
    altimeterInHg,
  }
}

export function normalizeTaf(taf: string) {
  return taf.trim().replace(/\s+/g, ' ').toUpperCase()
}

export function parseTaf(rawTaf: string) {
  const taf = normalizeTaf(rawTaf)
  const parts = taf.split(' ').filter(Boolean)

  const idx = parts[0] === 'TAF' ? 1 : 0
  const icao = parts[idx] && /^[A-Z0-9]{4}$/.test(parts[idx]) ? parts[idx] : null

  return {
    icao,
    raw: taf,
  }
}
