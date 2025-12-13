export function normalizeIcaoCode(code: string) {
  return code.trim().toUpperCase()
}

export function isValidIcaoCode(code: string) {
  return /^[A-Z0-9]{4}$/.test(normalizeIcaoCode(code))
}
