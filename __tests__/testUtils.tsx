import React, { PropsWithChildren } from 'react'
import { AirportProvider } from '@/contexts/AirportContext'

export function AppTestProvider({ children }: PropsWithChildren) {
  return <AirportProvider>{children}</AirportProvider>
}

export async function flushPromises() {
  await new Promise((resolve) => setTimeout(resolve, 0))
}
