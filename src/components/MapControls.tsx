import React from 'react'

export interface MapControlsState {
  showFlightTracks: boolean
  showCoverageZone: boolean
  showWeatherOverlay: boolean
  showIcingLayer: boolean
  showPrecipitationLayer: boolean
}

interface MapControlsProps {
  state: MapControlsState
  onStateChange: (newState: Partial<MapControlsState>) => void
  markerCount?: number
  loading?: boolean
}

export function MapControls({ state, onStateChange, markerCount = 0, loading = false }: MapControlsProps) {
  const toggleControl = (key: keyof MapControlsState) => {
    onStateChange({
      [key]: !state[key],
    })
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 space-y-3 w-full max-w-xs">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-aviation-darkblue text-sm">Map Controls</h3>
        {loading && <span className="inline-block w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>}
      </div>

      <div className="space-y-2 border-t pt-3">
        <label className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            type="checkbox"
            checked={state.showCoverageZone}
            onChange={() => toggleControl('showCoverageZone')}
            className="w-4 h-4 rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">200 NM Zone</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            type="checkbox"
            checked={state.showFlightTracks}
            onChange={() => toggleControl('showFlightTracks')}
            className="w-4 h-4 rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Flight Tracks</span>
        </label>
      </div>

      <div className="space-y-2 border-t pt-3">
        <h4 className="font-semibold text-gray-700 text-xs uppercase">Weather Overlays</h4>

        <label className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            type="checkbox"
            checked={state.showWeatherOverlay}
            onChange={() => toggleControl('showWeatherOverlay')}
            className="w-4 h-4 rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Weather</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            type="checkbox"
            checked={state.showIcingLayer}
            onChange={() => toggleControl('showIcingLayer')}
            className="w-4 h-4 rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Icing Layer</span>
        </label>

        <label className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 p-2 rounded">
          <input
            type="checkbox"
            checked={state.showPrecipitationLayer}
            onChange={() => toggleControl('showPrecipitationLayer')}
            className="w-4 h-4 rounded border-gray-300"
          />
          <span className="text-sm text-gray-700">Precipitation</span>
        </label>
      </div>

      {markerCount > 0 && (
        <div className="border-t pt-3 text-xs text-gray-600">
          <div className="flex justify-between">
            <span>Aircraft</span>
            <span className="font-semibold">{markerCount}</span>
          </div>
        </div>
      )}
    </div>
  )
}
