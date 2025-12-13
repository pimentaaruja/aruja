import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { AirportProvider } from '@/contexts/AirportContext'
import { Home } from '@/pages/Home'
import { Weather } from '@/pages/Weather'
import { Flights } from '@/pages/Flights'
import { Combined } from '@/pages/Combined'
import { Offline } from '@/pages/Offline'

function App() {
  return (
    <ErrorBoundary>
      <AirportProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/weather" element={<Weather />} />
            <Route path="/flights" element={<Flights />} />
            <Route path="/combined" element={<Combined />} />
            <Route path="/offline" element={<Offline />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </BrowserRouter>
      </AirportProvider>
    </ErrorBoundary>
  )
}

export default App
