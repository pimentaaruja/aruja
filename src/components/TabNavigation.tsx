import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

interface Tab {
  id: string
  label: string
  icon: string
  path: string
}

interface TabNavigationProps {
  tabs?: Tab[]
}

const defaultTabs: Tab[] = [
  { id: 'home', label: 'Home', icon: '🏠', path: '/' },
  { id: 'weather', label: 'Weather', icon: '🌤️', path: '/weather' },
  { id: 'flights', label: 'Flights', icon: '✈️', path: '/flights' },
  { id: 'combined', label: 'Combined', icon: '📊', path: '/combined' },
]

export function TabNavigation({ tabs = defaultTabs }: TabNavigationProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const [currentTabIndex, setCurrentTabIndex] = useState(0)

  // Update current tab based on location
  useEffect(() => {
    const index = tabs.findIndex((tab) => tab.path === location.pathname)
    if (index !== -1) {
      setCurrentTabIndex(index)
    }
  }, [location.pathname, tabs])

  // Handle swipe navigation on mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    setTouchEnd(e.changedTouches[0].clientX)
    handleSwipe()
  }

  const handleSwipe = () => {
    if (!touchStart || !touchEnd) return

    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe && currentTabIndex < tabs.length - 1) {
      navigate(tabs[currentTabIndex + 1].path)
    } else if (isRightSwipe && currentTabIndex > 0) {
      navigate(tabs[currentTabIndex - 1].path)
    }
  }

  return (
    <nav
      className="border-b border-gray-200 bg-white sticky top-0 z-40"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="container mx-auto">
        <div
          className="flex overflow-x-auto md:overflow-visible"
          role="tablist"
          aria-label="Main navigation"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={currentTabIndex === index}
              onClick={() => navigate(tab.path)}
              className={`flex-1 md:flex-none px-6 py-4 font-medium border-b-2 transition-all whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 ${
                currentTabIndex === index
                  ? 'tab-active text-aviation-darkblue'
                  : 'tab-inactive text-gray-600'
              }`}
            >
              <span className="inline-block md:hidden mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  )
}
