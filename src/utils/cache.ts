export interface CacheEntry<T> {
  value: T
  createdAt: number
  expiresAt: number
}

const CACHE_PREFIX = 'aerotrack_cache:'

function storageKey(key: string) {
  return `${CACHE_PREFIX}${key}`
}

export function setCachedValue<T>(key: string, value: T, ttlMs: number) {
  const now = Date.now()
  const entry: CacheEntry<T> = {
    value,
    createdAt: now,
    expiresAt: now + Math.max(0, ttlMs),
  }

  try {
    localStorage.setItem(storageKey(key), JSON.stringify(entry))
  } catch {
    // ignore quota / storage errors
  }
}

export function getCacheEntry<T>(key: string): CacheEntry<T> | null {
  try {
    const raw = localStorage.getItem(storageKey(key))
    if (!raw) return null
    return JSON.parse(raw) as CacheEntry<T>
  } catch {
    return null
  }
}

export function getCachedValue<T>(
  key: string,
  options: { allowExpired?: boolean } = {}
): T | null {
  const entry = getCacheEntry<T>(key)
  if (!entry) return null

  if (!options.allowExpired && entry.expiresAt <= Date.now()) {
    return null
  }

  return entry.value
}

export function clearCachedValue(key: string) {
  try {
    localStorage.removeItem(storageKey(key))
  } catch {
    // ignore
  }
}

export const lastKeyStorage = {
  set: (type: 'weather' | 'flights', key: string) => {
    try {
      localStorage.setItem(`aerotrack_last:${type}`, key)
    } catch {
      // ignore
    }
  },
  get: (type: 'weather' | 'flights') => {
    try {
      return localStorage.getItem(`aerotrack_last:${type}`)
    } catch {
      return null
    }
  },
}
