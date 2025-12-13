import { isValidIcaoCode, normalizeIcaoCode } from '@/utils/airport'

describe('airport utils', () => {
  test('normalizeIcaoCode uppercases and trims', () => {
    expect(normalizeIcaoCode(' kjfk ')).toBe('KJFK')
  })

  test('isValidIcaoCode validates 4 alphanumeric characters', () => {
    expect(isValidIcaoCode('KJFK')).toBe(true)
    expect(isValidIcaoCode('KJF')).toBe(false)
    expect(isValidIcaoCode('KJFKA')).toBe(false)
    expect(isValidIcaoCode('KJF-')).toBe(false)
    expect(isValidIcaoCode('1234')).toBe(true)
  })
})
