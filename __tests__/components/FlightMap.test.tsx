import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FlightMap } from '@/components/FlightMap'
import { Flight } from '@/types'

describe('FlightMap', () => {
  const flights: Flight[] = [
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
      lastUpdate: new Date('2025-01-01T00:00:01Z').toISOString(),
    },
    {
      callsign: 'BBB456',
      airline: 'Bravo',
      aircraftType: 'B738',
      latitude: 41.0,
      longitude: -72.0,
      altitude: 350,
      speed: 380,
      heading: 180,
      departure: 'KLAX',
      arrival: 'KJFK',
      status: 'in-flight',
      lastUpdate: new Date('2025-01-01T00:00:02Z').toISOString(),
    },
  ]

  test('creates markers and can toggle layer', async () => {
    const user = userEvent.setup()
    render(<FlightMap flights={flights} />)

    expect(screen.getByLabelText(/flight map/i)).toHaveTextContent('markers: 2')

    await user.click(screen.getByRole('checkbox', { name: /flights layer/i }))

    expect(screen.getByLabelText(/flight map/i)).toHaveTextContent('markers: 0')
  })
})
