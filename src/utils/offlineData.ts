import { Flight, WeatherData } from '@/types'
import { getCachedValue, lastKeyStorage } from '@/utils/cache'

export function getLastKnownWeather() {
  const key = lastKeyStorage.get('weather')
  if (!key) return null
  return getCachedValue<WeatherData>(key, { allowExpired: true })
}

export function getLastKnownFlights() {
  const key = lastKeyStorage.get('flights')
  if (!key) return null
  return getCachedValue<Flight[]>(key, { allowExpired: true })
}
