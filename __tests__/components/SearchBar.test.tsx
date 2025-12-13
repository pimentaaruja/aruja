import React from 'react'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MockAdapter from 'axios-mock-adapter'
import { SearchBar } from '@/components/SearchBar'
import { apiClient } from '@/utils/apiClient'
import { AppTestProvider, flushPromises } from '../testUtils'

describe('SearchBar', () => {
  const mock = new MockAdapter(apiClient)

  beforeEach(() => {
    mock.reset()
    localStorage.clear()
  })

  test('shows validation error for invalid ICAO code', async () => {
    const user = userEvent.setup()

    render(
      <AppTestProvider>
        <SearchBar />
      </AppTestProvider>
    )

    await user.type(screen.getByLabelText(/airport icao search/i), 'KJF')
    await user.click(screen.getByRole('button', { name: /search airport/i }))

    expect(
      await screen.findByText(/icao code must be 4 alphanumeric characters/i)
    ).toBeInTheDocument()
  })

  test('calls geolocation and selects nearest airport', async () => {
    const user = userEvent.setup()

    Object.defineProperty(global.navigator, 'geolocation', {
      value: {
        getCurrentPosition: (success: any) =>
          success({ coords: { latitude: 40.0, longitude: -73.0 } }),
      },
      configurable: true,
    })

    mock.onGet('/api/airport/nearest').reply(200, {
      icao: 'KJFK',
      iata: 'JFK',
      name: 'John F Kennedy Intl',
      latitude: 40.6413,
      longitude: -73.7781,
      elevation: 13,
      city: 'New York',
      country: 'US',
    })

    const onAirportSelect = jest.fn()

    render(
      <AppTestProvider>
        <SearchBar onAirportSelect={onAirportSelect} />
      </AppTestProvider>
    )

    await user.click(screen.getByRole('button', { name: /use my location/i }))

    expect(onAirportSelect).toHaveBeenCalledWith(expect.objectContaining({ icao: 'KJFK' }))
    expect((screen.getByLabelText(/airport icao search/i) as HTMLInputElement).value).toBe('KJFK')
  })

  test('fetches suggestions and selects airport', async () => {
    jest.useFakeTimers()
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })

    mock.onGet('/api/airports/search').reply(200, [
      {
        icao: 'KJFK',
        iata: 'JFK',
        name: 'John F Kennedy Intl',
        latitude: 40.6413,
        longitude: -73.7781,
        elevation: 13,
        city: 'New York',
        country: 'US',
      },
    ])

    const onAirportSelect = jest.fn()

    render(
      <AppTestProvider>
        <SearchBar onAirportSelect={onAirportSelect} />
      </AppTestProvider>
    )

    await user.type(screen.getByLabelText(/airport icao search/i), 'KJ')

    await act(async () => {
      jest.advanceTimersByTime(350)
      await flushPromises()
    })

    await user.click(await screen.findByRole('button', { name: /kjfk/i }))

    expect(onAirportSelect).toHaveBeenCalledWith(expect.objectContaining({ icao: 'KJFK' }))

    jest.useRealTimers()
  })
})
