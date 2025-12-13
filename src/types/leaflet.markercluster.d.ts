declare module 'leaflet.markercluster' {
  import L from 'leaflet'

  export interface MarkerClusterGroupOptions extends L.FeatureGroupOptions {
    maxClusterRadius?: number
    disableClusteringAtZoom?: number
    iconCreateFunction?: (cluster: unknown) => L.Icon
    chunkedLoading?: boolean
    chunkInterval?: number
    chunkDelay?: number
    maxZoom?: number
    animate?: boolean
    animateAddingMarkers?: boolean
    removeOutsideVisibleBounds?: boolean
    spiderfyOnMaxZoom?: boolean
    showCoverageOnHover?: boolean
    zoomToBoundsOnClick?: boolean
    polygonOptions?: L.PolylineOptions
  }

  export class MarkerClusterGroup extends L.FeatureGroup {
    constructor(options?: MarkerClusterGroupOptions)
    addLayer(layer: L.Layer): this
    removeLayer(layer: L.Layer): this
    getLayers(): L.Layer[]
  }

  export default MarkerClusterGroup
}
