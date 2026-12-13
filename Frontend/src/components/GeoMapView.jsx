import { useEffect, useMemo } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import { latLngBounds } from 'leaflet'
import 'leaflet/dist/leaflet.css'

const deviceColors = {
  Desktop: '#2563eb',
  Mobile: '#0f766e',
  Tablet: '#f59e0b',
  Other: '#7c3aed',
}

function FitBounds({ points }) {
  const map = useMap()

  useEffect(() => {
    if (!points.length) {
      return
    }

    const bounds = latLngBounds(points.map((point) => [point.latitude, point.longitude]))
    map.fitBounds(bounds.pad(0.2), { animate: false })
  }, [map, points])

  return null
}

export default function GeoMapView({ points = [] }) {
  const validPoints = useMemo(() => points.filter((point) => typeof point.latitude === 'number' && typeof point.longitude === 'number'), [points])
  const center = validPoints.length
    ? [validPoints[0].latitude, validPoints[0].longitude]
    : [20, 0]

  const maxClicksAtLocation = Math.max(...validPoints.map((point) => point.clicks || 1), 1)

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
      <div className="flex flex-col gap-1 border-b border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Live click map</p>
          <h3 className="mt-0.5 text-sm font-semibold text-slate-900">Exact click locations</h3>
        </div>
        <p className="tabular-nums text-xs text-slate-500">
          {validPoints.length ? `${validPoints.length} recorded locations` : 'No coordinates available yet'}
        </p>
      </div>

      {validPoints.length ? (
        <div className="grid divide-y divide-slate-200 lg:grid-cols-[1.25fr_0.75fr] lg:divide-x lg:divide-y-0">
          <div className="overflow-hidden">
            <MapContainer
              center={center}
              zoom={2}
              scrollWheelZoom
              className="h-72 w-full lg:h-80"
              worldCopyJump
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitBounds points={validPoints} />
              {validPoints.map((point, index) => {
                const weight = (point.clicks || 1) / maxClicksAtLocation
                const radius = 5 + weight * 11
                const color = deviceColors[point.device] || '#38bdf8'

                return (
                  <CircleMarker
                    key={`${point.latitude}-${point.longitude}-${index}`}
                    center={[point.latitude, point.longitude]}
                    radius={radius}
                    pathOptions={{
                      color,
                      fillColor: color,
                      fillOpacity: 0.45,
                      weight: 2,
                    }}
                  >
                    <Popup>
                      <div className="grid gap-1 text-xs">
                        <div className="font-semibold text-slate-900">{point.city || 'Unknown city'}</div>
                        <div className="text-slate-600">{point.region || 'Unknown region'}, {point.country || 'Unknown country'}</div>
                        <div className="text-slate-600">{point.device || 'Unknown device'}</div>
                        <div className="text-slate-500">{new Date(point.clickedAt).toLocaleString()}</div>
                      </div>
                    </Popup>
                  </CircleMarker>
                )
              })}
            </MapContainer>
          </div>

          <div className="scrollbar-thin max-h-72 divide-y divide-slate-100 overflow-y-auto lg:max-h-80">
            {validPoints.map((point, index) => (
              <div key={`${point.latitude}-${point.longitude}-${index}`} className="px-4 py-2.5 transition-colors hover:bg-slate-50/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-slate-900">
                    {point.city || 'Unknown city'}
                  </span>
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                    {point.device || 'Device'}
                  </span>
                </div>
                <div className="mt-0.5 truncate text-xs text-slate-500">
                  {point.region || 'Unknown region'}, {point.country || 'Unknown country'}
                </div>
                <div className="mt-1 tabular-nums text-[11px] text-slate-400">
                  {point.latitude.toFixed(3)}, {point.longitude.toFixed(3)}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="p-6 text-center text-xs text-slate-500">
          No coordinate data is available yet for the map.
        </div>
      )}
    </div>
  )
}