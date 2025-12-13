import React from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { FlightsList } from '@/components/FlightsList'
import { Flight } from '@/types'

describe('FlightsList', () => {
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

  test('sorts by altitude descending by default', () => {
    render(<FlightsList flights={flights} />)

    const table = screen.getByRole('table')
    const rows = within(table).getAllByRole('row')

    // rows[0] is header
    const firstDataRow = rows[1]
    expect(within(firstDataRow).getByText('BBB456')).toBeInTheDocument()
  })

  test('filters by airline and handles click selection', async () => {
    const user = userEvent.setup()
    const onFlightSelect = jest.fn()

    render(<FlightsList flights={flights} onFlightSelect={onFlightSelect} />)

    await user.click(screen.getByRole('button', { name: 'Alpha' }))

    const table = screen.getByRole('table')
    expect(within(table).queryByText('BBB456')).not.toBeInTheDocument()
    expect(within(table).getByText('AAA123')).toBeInTheDocument()

    await user.click(within(table).getByText('AAA123'))
    expect(onFlightSelect).toHaveBeenCalledWith(expect.objectContaining({ callsign: 'AAA123' }))
  })

  test('sorts by callsign when header is clicked', async () => {
    const user = userEvent.setup()

    render(<FlightsList flights={flights} />)

    await user.click(screen.getByRole('button', { name: /callsign/i }))

    const table = screen.getByRole('table')
    const rows = within(table).getAllByRole('row')
    const firstDataRow = rows[1]
    expect(within(firstDataRow).getByText('BBB456')).toBeInTheDocument()
  })
})
