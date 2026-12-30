import { useEffect } from 'react'
import { MapContainer, TileLayer, ZoomControl, Polyline, CircleMarker, Tooltip, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { ACCES } from './config'

function Fit({ line }) {
  const map = useMap()
  useEffect(() => { map.fitBounds(line, { padding: [34, 34], animate: false }) }, [map, line])
  return null
}

function Place({ at, label, side = 'right', color }) {
  return (
    <CircleMarker center={at} radius={7} interactive={false} pathOptions={{ color: '#1D2B52', weight: 2, fillColor: color, fillOpacity: 1 }}>
      <Tooltip permanent direction={side} offset={[side === 'left' ? -8 : 8, 0]}>{label}</Tooltip>
    </CircleMarker>
  )
}

/** Carte de l'accès : le chemin depuis le parking, ou une sortie de Dom. */
export default function ClimbMap({ line, short }) {
  return (
    <MapContainer center={ACCES.sommet} zoom={15} scrollWheelZoom={false} zoomControl={false} className="climb__map">
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
      <ZoomControl position="topleft" zoomInTitle="Agrandir la carte" zoomOutTitle="Réduire la carte" />
      <Polyline positions={line} pathOptions={{ color: '#c2185b', weight: 4, opacity: 0.9 }} />
      <Place at={ACCES.sommet} label="Le Signal" side="left" color="#FFD700" />
      {short && <Place at={ACCES.parking} label="Parking" color="#fff" />}
      {short && <Place at={ACCES.toilettes} label="Toilettes" color="#A0DDF3" />}
      <Fit line={line} />
    </MapContainer>
  )
}
