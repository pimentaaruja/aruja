import React from 'react'
import { Link } from 'react-router-dom'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'

export function OfflineBanner() {
  const { isOnline } = useOnlineStatus()

  if (isOnline) return null

  return (
    <div className="bg-yellow-100 text-yellow-900 border-b border-yellow-200">
      <div className="container mx-auto px-4 md:px-6 py-2 flex items-center justify-between gap-3">
        <div className="text-sm font-medium">
          Offline mode: showing last known data where available.
        </div>
        <Link
          to="/offline"
          className="text-sm underline font-semibold hover:text-yellow-800"
        >
          View offline page
        </Link>
      </div>
    </div>
  )
}
