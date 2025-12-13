import { normalizeMetar, parseMetar, normalizeTaf, parseTaf } from '@/utils/metar'

describe('METAR/TAF utils', () => {
  test('normalizeMetar uppercases and collapses whitespace', () => {
    expect(normalizeMetar(' kjfk  121651z  18012kt ')).toBe('KJFK 121651Z 18012KT')
  })

  test('parseMetar extracts common fields', () => {
    const metar = 'KJFK 121651Z 18012G20KT 10SM FEW050 SCT250 18/12 A2992'
    const parsed = parseMetar(metar)

    expect(parsed.icao).toBe('KJFK')
    expect(parsed.wind.direction).toBe(180)
    expect(parsed.wind.speedKt).toBe(12)
    expect(parsed.wind.gustKt).toBe(20)
    expect(parsed.temperatureC).toBe(18)
    expect(parsed.dewpointC).toBe(12)
    expect(parsed.altimeterInHg).toBeCloseTo(29.92, 2)
    expect(parsed.visibilityMeters).toBeGreaterThan(15000)
  })

  test('normalizeTaf and parseTaf extract ICAO', () => {
    const taf = 'TAF  kjfk 121720Z 1218/1324 18012KT P6SM SCT040'
    expect(normalizeTaf(taf)).toContain('TAF KJFK')
    expect(parseTaf(taf).icao).toBe('KJFK')
  })
})
