import React from 'react'
import { render, screen } from '@testing-library/react'
import { WeatherCard } from '@/components/WeatherCard'

describe('WeatherCard', () => {
  test('renders METAR data and formatted fields', () => {
    render(
      <WeatherCard
        data={{
          icao: 'KJFK',
          metar: 'KJFK 121651Z 18012KT 10SM FEW050 18/12 A2992',
          taf: 'TAF KJFK ...',
          wind: { direction: 180, speed: 12, gust: 20 },
          visibility: 10000,
          temperature: 18,
          dewpoint: 12,
          altimeter: 29.92,
          conditions: ['FEW050'],
          alerts: [{ type: 'WIND', severity: 'LOW', message: 'Gusty' }],
          timestamp: new Date('2025-01-01T00:00:00Z').toISOString(),
        }}
      />
    )

    expect(screen.getByText('18°C')).toBeInTheDocument()
    expect(screen.getByText(/dew point: 12/i)).toBeInTheDocument()
    expect(screen.getByText(/180°/i)).toBeInTheDocument()
    expect(screen.getByText(/10\.0/i)).toBeInTheDocument()
    expect(screen.getByText(/29\.92/i)).toBeInTheDocument()
    expect(screen.getByText(/METAR:/)).toBeInTheDocument()
    expect(screen.getByText(/Weather Alerts/i)).toBeInTheDocument()
  })
})
