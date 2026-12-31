import { useEffect } from 'react'
import { MapContainer, TileLayer, ZoomControl, Polyline, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { tr } from '../../lib/lang'

function FitBounds({ polyline }) {
  const map = useMap()
  useEffect(() => {
    if (!polyline || polyline.length < 2) return
    const bounds = L.latLngBounds(polyline.map(p => [p[0], p[1]]))
    map.fitBounds(bounds, { padding: [16, 16] })
  }, [map, polyline])
  return null
}

function pickCenter(polyline) {
  const mid = polyline[Math.floor(polyline.length / 2)]
  return [mid[0], mid[1]]
}

export default function TrainingMap({ polyline, mapKey }) {
  return (
    <MapContainer
      key={mapKey}
      center={pickCenter(polyline)}
      zoom={13}
      scrollWheelZoom={true}
      dragging={true}
      zoomControl={false}
      className="training-card__map"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      />
      <ZoomControl position="topleft" zoomInTitle={tr('Agrandir la carte', 'Zoom in')} zoomOutTitle={tr('Réduire la carte', 'Zoom out')} />
      <Polyline
        positions={polyline}
        pathOptions={{ color: '#1D2B52', weight: 3, opacity: 0.85 }}
      />
      <FitBounds polyline={polyline} />
    </MapContainer>
  )
}
