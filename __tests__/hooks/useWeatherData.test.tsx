import { renderHook, waitFor } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { useWeatherData } from '@/hooks/useWeatherData'
import { apiClient } from '@/utils/apiClient'

describe('useWeatherData', () => {
  const mock = new MockAdapter(apiClient)

  beforeEach(() => {
    mock.reset()
    localStorage.clear()
  })

  test('fetches weather and caches with TTL', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2025-01-01T00:00:00Z'))

    const payload = {
      icao: 'KJFK',
      metar: 'KJFK ...',
      taf: 'TAF ...',
      wind: { direction: 180, speed: 10 },
      visibility: 10000,
      temperature: 18,
      dewpoint: 12,
      altimeter: 29.92,
      conditions: [],
      alerts: [],
      timestamp: new Date('2025-01-01T00:00:00Z').toISOString(),
    }

    mock.onGet('/api/weather/KJFK').reply(200, payload)

    const first = renderHook(() => useWeatherData('KJFK', { autoRefresh: false, cacheTTL: 60000 }))

    await waitFor(() => expect(first.result.current.data).toEqual(payload))
    expect(mock.history.get).toHaveLength(1)

    first.unmount()

    const second = renderHook(() => useWeatherData('KJFK', { autoRefresh: false, cacheTTL: 60000 }))
    await waitFor(() => expect(second.result.current.data).toEqual(payload))

    expect(mock.history.get).toHaveLength(1)

    second.unmount()

    jest.setSystemTime(new Date('2025-01-01T00:01:01Z'))

    const third = renderHook(() => useWeatherData('KJFK', { autoRefresh: false, cacheTTL: 60000 }))
    await waitFor(() => expect(third.result.current.data).toEqual(payload))

    expect(mock.history.get).toHaveLength(2)

    third.unmount()
    jest.useRealTimers()
  })

  test('refreshes on interval when enabled', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2025-01-01T00:00:00Z'))

    const payload = {
      icao: 'KJFK',
      metar: 'KJFK ...',
      taf: 'TAF ...',
      wind: { direction: 180, speed: 10 },
      visibility: 10000,
      temperature: 18,
      dewpoint: 12,
      altimeter: 29.92,
      conditions: [],
      alerts: [],
      timestamp: new Date('2025-01-01T00:00:00Z').toISOString(),
    }

    mock.onGet('/api/weather/KJFK').reply(200, payload)

    const hook = renderHook(() =>
      useWeatherData('KJFK', { autoRefresh: true, refreshInterval: 1000, cacheTTL: 0 })
    )

    await waitFor(() => expect(hook.result.current.data).toEqual(payload))

    jest.advanceTimersByTime(1100)

    await waitFor(() => expect(mock.history.get.length).toBeGreaterThanOrEqual(2))

    hook.unmount()
    jest.useRealTimers()
  })

  test('normalizes rate limit errors (429)', async () => {
    mock.onGet('/api/weather/KJFK').reply(429)

    const hook = renderHook(() => useWeatherData('KJFK', { autoRefresh: false }))

    await waitFor(() => expect(hook.result.current.error?.message).toMatch(/rate limit/i))
  })
})
