import React, { ReactNode } from 'react'
import { TabNavigation } from '@/components/TabNavigation'
import { OfflineBanner } from '@/components/OfflineBanner'
import { InstallPrompt } from '@/components/InstallPrompt'

interface MainLayoutProps {
  children: ReactNode
  showSidebar?: boolean
  sidebarContent?: ReactNode
}

export function MainLayout({
  children,
  showSidebar = false,
  sidebarContent,
}: MainLayoutProps) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <header className="bg-gradient-to-r from-aviation-darkblue to-aviation-darkblue text-white p-4 md:p-6 shadow-md">
        <div className="container mx-auto">
          <h1 className="text-2xl md:text-3xl font-bold">AeroTrack</h1>
          <p className="text-blue-100 text-sm md:text-base mt-1">Real-time Aviation Monitor</p>
        </div>
      </header>

      <OfflineBanner />
      <InstallPrompt />

      {/* Navigation Tabs */}
      <TabNavigation />

      {/* Main Content */}
      <main className="flex-1">
        <div className="flex flex-col lg:flex-row">
          {/* Sidebar - Hidden on mobile, visible on desktop */}
          {showSidebar && (
            <aside className="hidden lg:block w-64 border-r border-gray-200 bg-gray-50 p-4 md:p-6">
              {sidebarContent}
            </aside>
          )}

          {/* Main content area */}
          <div className="flex-1 p-4 md:p-6 overflow-y-auto">
            <div className="container mx-auto max-w-6xl">
              {children}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 p-4 md:p-6 text-center text-gray-600 text-sm">
        <p>AeroTrack © 2025 • Real-time Aviation Data</p>
      </footer>
    </div>
  )
}
