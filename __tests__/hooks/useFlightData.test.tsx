import { renderHook, waitFor, act } from '@testing-library/react'
import MockAdapter from 'axios-mock-adapter'
import { useFlightData } from '@/hooks/useFlightData'
import { apiClient } from '@/utils/apiClient'

describe('useFlightData', () => {
  const mock = new MockAdapter(apiClient)

  beforeEach(() => {
    mock.reset()
    localStorage.clear()
  })

  test('fetches flights and deduplicates by callsign', async () => {
    const now = new Date('2025-01-01T00:00:00Z')

    mock.onGet('/api/flights/40/-73').reply(200, [
      {
        callsign: 'AAA123',
        airline: 'Alpha',
        aircraftType: 'A320',
        latitude: 40.0,
        longitude: -73.0,
        altitude: 300,
        speed: 420,
        heading: 90,
        departure: 'KJFK',
        arrival: 'KBOS',
        status: 'in-flight',
        lastUpdate: new Date(now.getTime()).toISOString(),
      },
      {
        callsign: 'AAA123',
        airline: 'Alpha',
        aircraftType: 'A320',
        latitude: 40.1,
        longitude: -73.1,
        altitude: 320,
        speed: 425,
        heading: 92,
        departure: 'KJFK',
        arrival: 'KBOS',
        status: 'in-flight',
        lastUpdate: new Date(now.getTime() + 1000).toISOString(),
      },
    ])

    const hook = renderHook(() => useFlightData(40, -73, { autoRefresh: false }))

    await waitFor(() => expect(hook.result.current.data.length).toBe(1))
    expect(hook.result.current.data[0].altitude).toBe(320)
  })

  test('falls back to cached data when offline/error', async () => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date('2025-01-01T00:00:00Z'))

    mock.onGet('/api/flights/40/-73').reply(200, [
      {
        callsign: 'AAA123',
        airline: 'Alpha',
        aircraftType: 'A320',
        latitude: 40.0,
        longitude: -73.0,
        altitude: 300,
        speed: 420,
        heading: 90,
        departure: 'KJFK',
        arrival: 'KBOS',
        status: 'in-flight',
        lastUpdate: new Date('2025-01-01T00:00:00Z').toISOString(),
      },
    ])

    const hook = renderHook(() => useFlightData(40, -73, { autoRefresh: false, cacheTTL: 1000 }))

    await waitFor(() => expect(hook.result.current.data.length).toBe(1))

    jest.setSystemTime(new Date('2025-01-01T00:00:02Z'))
    mock.reset()
    mock.onGet('/api/flights/40/-73').networkError()

    await act(async () => {
      await hook.result.current.refetch()
    })

    expect(hook.result.current.data.length).toBe(1)
    expect(hook.result.current.error?.message).toMatch(/network/i)

    hook.unmount()
    jest.useRealTimers()
  })
})
