import { useEffect, useRef, useState } from 'react'
import {
  AttributionControl,
  Map as MapLibreMap,
  Marker,
  setWorkerUrl,
} from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import 'maplibre-gl/dist/maplibre-gl.css'
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Globe,
  LoaderCircle,
  MapPin,
  Navigation,
  Search,
  Sun,
  X,
} from 'lucide-react'

setWorkerUrl(workerUrl)

const STYLES = {
  light: 'https://tiles.openfreemap.org/styles/liberty',
  dark: 'https://tiles.openfreemap.org/styles/dark',
}

const RASTER_STYLES = {
  satellite: {
    version: 8,
    sources: {
      esri: {
        type: 'raster',
        tiles: ['https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        attribution: 'Tiles © Esri',
        maxzoom: 19,
      },
    },
    layers: [{ id: 'esri-satellite', type: 'raster', source: 'esri' }],
  },
  terrain: {
    version: 8,
    sources: {
      topo: {
        type: 'raster',
        tiles: ['https://tile.opentopomap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        attribution: '© OpenTopoMap (CC-BY-SA) © OpenStreetMap contributors',
        maxzoom: 17,
      },
    },
    layers: [{ id: 'topo-terrain', type: 'raster', source: 'topo' }],
  },
}

const CAMEROON_CENTER = [12.3547, 7.3697]
const DEFAULT_ZOOM = 5.2
const ATTRIBUTION = '© OpenFreeMap © OpenMapTiles © OpenStreetMap contributors'

const ensure3DBuildings = (map, theme) => {
  const style = map.getStyle()
  if (!style || (style.layers || []).some((layer) => layer.type === 'fill-extrusion')) return

  let sourceId = Object.keys(style.sources || {}).find((id) => style.sources[id].type === 'vector')
  if (!sourceId) {
    if (!map.getSource('mekabricks-openfreemap')) {
      map.addSource('mekabricks-openfreemap', { type: 'vector', url: 'https://tiles.openfreemap.org/planet' })
    }
    sourceId = 'mekabricks-openfreemap'
  }

  const firstLabelLayer = (style.layers || []).find((layer) => layer.type === 'symbol')
  map.addLayer({
    id: 'mekabricks-3d-buildings',
    type: 'fill-extrusion',
    source: sourceId,
    'source-layer': 'building',
    minzoom: 13,
    filter: ['!=', ['get', 'hide_3d'], true],
    paint: {
      'fill-extrusion-color': theme === 'dark' ? '#5c676d' : '#d8d1c6',
      'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
      'fill-extrusion-height': ['interpolate', ['linear'], ['zoom'], 13, 0, 14.5, ['coalesce', ['get', 'render_height'], 8]],
      'fill-extrusion-opacity': 0.78,
    },
  }, firstLabelLayer?.id)
}

const zoomForResult = (result) => {
  const type = result.addresstype || result.type || ''
  if (type === 'country') return 5
  if (['state', 'region', 'province'].includes(type)) return 7
  if (['county', 'department'].includes(type)) return 9
  if (type === 'city') return 11.5
  if (['town', 'municipality'].includes(type)) return 12
  if (['village', 'hamlet', 'suburb', 'quarter', 'neighbourhood'].includes(type)) return 13.5
  return 12
}

const geocode = async (term, language, signal) => {
  const params = new URLSearchParams({
    format: 'jsonv2',
    q: term,
    limit: '5',
    addressdetails: '1',
    'accept-language': language === 'fr' ? 'fr' : 'en',
  })
  const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    signal,
    headers: {
      Accept: 'application/json',
      'User-Agent': 'MEKABRICKS-site/1.0 (Couragemenumeka@gmail.com)',
    },
  })
  if (!response.ok) throw new Error(`Geocoding request failed: ${response.status}`)
  const data = await response.json()
  return Array.isArray(data) ? data : []
}

const weatherIconFor = (code) => {
  if (!code) return Cloud
  if (code === 0) return Sun
  if ([1, 2].includes(code)) return CloudSun
  if (code === 3) return Cloud
  if ([45, 48].includes(code)) return CloudFog
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return CloudRain
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return CloudSnow
  if (code >= 95) return CloudLightning
  return Cloud
}

const splitPlaceName = (displayName = '') => {
  const parts = displayName.split(', ')
  return {
    title: parts[0] || displayName,
    subtitle: parts.slice(1, 4).join(', '),
  }
}

const ROUTE_SOURCE = 'mekabricks-route-source'
const ROUTE_LAYER = 'mekabricks-route-layer'

export default function LocationMap({ language, theme, t, address = '' }) {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const styleKeyRef = useRef(theme === 'dark' ? 'dark' : 'light')
  const themeRef = useRef(theme)
  const languageRef = useRef(language)
  const addressRef = useRef(address)
  const compassDialRef = useRef(null)
  const searchInputRef = useRef(null)
  const searchMarkerRef = useRef(null)
  const companyMarkerRef = useRef(null)
  const companyPointRef = useRef(null)
  const userPointRef = useRef(null)
  const userMarkerRef = useRef(null)
  const weatherAbortRef = useRef(null)
  const routeAbortRef = useRef(null)
  const routeGeojsonRef = useRef(null)

  const [mapFailed, setMapFailed] = useState(false)
  const [isGlobe, setIsGlobe] = useState(true)
  const [is3D, setIs3D] = useState(false)
  const [locating, setLocating] = useState(false)
  const [viewMode, setViewMode] = useState('roadmap')
  const [routeStatus, setRouteStatus] = useState('')
  const [weather, setWeather] = useState({ temp: null, code: 3 })

  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [showResults, setShowResults] = useState(false)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState(false)

  languageRef.current = language
  addressRef.current = address

  const updateWeather = async (lat, lng) => {
    weatherAbortRef.current?.abort()
    const controller = new AbortController()
    weatherAbortRef.current = controller
    try {
      const params = new URLSearchParams({
        latitude: lat.toFixed(4),
        longitude: lng.toFixed(4),
        current: 'temperature_2m,weather_code',
        timezone: 'auto',
      })
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, { signal: controller.signal })
      if (!response.ok) throw new Error(`Weather request failed: ${response.status}`)
      const data = await response.json()
      const temp = data?.current?.temperature_2m
      if (typeof temp !== 'number') throw new Error('Weather temperature missing')
      setWeather({ temp: Math.round(temp), code: data?.current?.weather_code ?? 3 })
    } catch (error) {
      if (error?.name === 'AbortError') return
      setWeather((current) => ({ ...current, code: current.code ?? 3 }))
    }
  }

  const clearRoute = () => {
    const map = mapRef.current
    if (!map) return
    if (map.getLayer(ROUTE_LAYER)) map.removeLayer(ROUTE_LAYER)
    if (map.getSource(ROUTE_SOURCE)) map.removeSource(ROUTE_SOURCE)
  }

  const drawRoute = async (from, to) => {
    const map = mapRef.current
    if (!map || !from || !to) return
    routeAbortRef.current?.abort()
    const controller = new AbortController()
    routeAbortRef.current = controller
    setRouteStatus(languageRef.current === 'fr' ? 'Traçage de l’itinéraire...' : 'Tracing route...')
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${from[0]},${from[1]};${to[0]},${to[1]}?overview=full&geometries=geojson`
      const response = await fetch(url, { signal: controller.signal })
      if (!response.ok) throw new Error(`Route request failed: ${response.status}`)
      const data = await response.json()
      const coords = data?.routes?.[0]?.geometry?.coordinates
      if (!Array.isArray(coords) || coords.length < 2) throw new Error('No route')
      const geojson = { type: 'Feature', geometry: { type: 'LineString', coordinates: coords } }
      routeGeojsonRef.current = geojson
      if (map.getSource(ROUTE_SOURCE)) {
        map.getSource(ROUTE_SOURCE).setData(geojson)
      } else {
        map.addSource(ROUTE_SOURCE, { type: 'geojson', data: geojson })
        map.addLayer({
          id: ROUTE_LAYER,
          type: 'line',
          source: ROUTE_SOURCE,
          paint: {
            'line-color': '#f36b16',
            'line-width': 5,
            'line-opacity': 0.9,
          },
        })
      }
      const lons = coords.map((c) => c[0])
      const lats = coords.map((c) => c[1])
      map.fitBounds([[Math.min(...lons), Math.min(...lats)], [Math.max(...lons), Math.max(...lats)]], { padding: 50, duration: 900 })
      setRouteStatus(languageRef.current === 'fr' ? 'Itinéraire affiché.' : 'Route shown.')
    } catch (error) {
      if (error?.name === 'AbortError') return
      clearRoute()
      setRouteStatus(languageRef.current === 'fr' ? 'Impossible de tracer l’itinéraire.' : 'Could not trace route.')
    }
  }

  const placeSearchResult = (result, fly = true, { isCompany = false } = {}) => {
    const lat = Number(result?.lat)
    const lon = Number(result?.lon)
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return
    const map = mapRef.current
    if (!map) return

    const marker = isCompany ? companyMarkerRef : searchMarkerRef
    marker.current?.remove()
    marker.current = new Marker({ color: '#c94f08' }).setLngLat([lon, lat]).addTo(map)
    if (isCompany) companyPointRef.current = [lon, lat]

    if (fly) {
      map.flyTo({ center: [lon, lat], zoom: zoomForResult(result), essential: true })
    }
  }

  const chooseResult = (result) => {
    if (!result) return
    placeSearchResult(result)
    const { title } = splitPlaceName(result.display_name)
    setQuery(title)
    setResults([])
    setShowResults(false)
    setActiveIndex(-1)
    setSearchError(false)
  }

  const clearSearch = () => {
    setQuery('')
    setResults([])
    setShowResults(false)
    setActiveIndex(-1)
    setSearchError(false)
    searchMarkerRef.current?.remove()
    searchMarkerRef.current = null
    mapRef.current?.flyTo({ center: CAMEROON_CENTER, zoom: DEFAULT_ZOOM, essential: true })
    searchInputRef.current?.focus()
  }

  const toggleGlobe = () => {
    const map = mapRef.current
    if (!map) return
    const next = map.getProjection?.()?.type !== 'globe'
    map.setProjection({ type: next ? 'globe' : 'mercator' })
    setIsGlobe(next)
  }

  const toggle3D = () => {
    const map = mapRef.current
    if (!map) return
    const next = !is3D
    setIs3D(next)
    map.easeTo({
      pitch: next ? 60 : 0,
      bearing: next ? -18 : map.getBearing(),
      duration: 850,
    })
  }

  const resetNorth = () => {
    mapRef.current?.easeTo({ bearing: 0, pitch: is3D ? mapRef.current.getPitch() : 0, duration: 550 })
  }

  const locateUser = () => {
    if (!navigator.geolocation || !mapRef.current) {
      setRouteStatus(languageRef.current === 'fr' ? 'Localisation indisponible sur cet appareil.' : 'Location is not available on this device.')
      setLocating(false)
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false)
        const map = mapRef.current
        if (!map) return
        const position = [coords.longitude, coords.latitude]
        userPointRef.current = position
        userMarkerRef.current?.remove()
        const markerElement = document.createElement('div')
        markerElement.className = 'map-user-dot'
        userMarkerRef.current = new Marker({ element: markerElement }).setLngLat(position).addTo(map)
        if (companyPointRef.current) {
          drawRoute(position, companyPointRef.current)
        } else {
          map.flyTo({ center: position, zoom: 13, essential: true })
          setRouteStatus(languageRef.current === 'fr' ? 'Position trouvée. L’itinéraire s’affichera quand l’adresse de l’entreprise sera confirmée.' : 'Location found. The route will appear once the company address is confirmed.')
        }
      },
      () => {
        setLocating(false)
        setRouteStatus(languageRef.current === 'fr' ? 'Permission de localisation refusée.' : 'Location permission was declined.')
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
    )
  }

  useEffect(() => {
    updateWeather(CAMEROON_CENTER[1], CAMEROON_CENTER[0])
    return () => {
      weatherAbortRef.current?.abort()
    }
  }, [])

  useEffect(() => {
    const container = mapContainerRef.current
    if (!container) return undefined

    let map
    try {
      map = new MapLibreMap({
        container,
        style: STYLES[styleKeyRef.current],
        center: CAMEROON_CENTER,
        zoom: DEFAULT_ZOOM,
        minZoom: 2,
        maxZoom: 18,
        attributionControl: false,
        maplibreLogo: false,
        dragRotate: true,
        pitchWithRotate: true,
        touchPitch: true,
        canvasContextAttributes: { antialias: true },
      })
    } catch {
      setMapFailed(true)
      return undefined
    }

    mapRef.current = map
    map.addControl(new AttributionControl({ compact: true, customAttribution: ATTRIBUTION }), 'bottom-left')

    let weatherTimer
    const onStyleLoad = () => {
      if (styleKeyRef.current === 'roadmap') ensure3DBuildings(map, themeRef.current)
      map.setProjection({ type: map.getProjection?.()?.type === 'globe' || isGlobe ? 'globe' : 'mercator' })
      if (routeGeojsonRef.current && !map.getSource(ROUTE_SOURCE)) {
        map.addSource(ROUTE_SOURCE, { type: 'geojson', data: routeGeojsonRef.current })
        map.addLayer({
          id: ROUTE_LAYER,
          type: 'line',
          source: ROUTE_SOURCE,
          paint: { 'line-color': '#f36b16', 'line-width': 5, 'line-opacity': 0.9 },
        })
      }
    }
    const onRotate = () => {
      if (compassDialRef.current) compassDialRef.current.style.transform = `rotate(${-map.getBearing()}deg)`
    }
    const onPitch = () => {
      const next = map.getPitch() > 8
      setIs3D((current) => (current === next ? current : next))
    }
    const onMoveEnd = () => {
      window.clearTimeout(weatherTimer)
      weatherTimer = window.setTimeout(() => {
        const center = map.getCenter()
        updateWeather(center.lat, center.lng)
      }, 400)
    }

    map.on('style.load', onStyleLoad)
    map.on('rotate', onRotate)
    map.on('pitch', onPitch)
    map.on('moveend', onMoveEnd)

    return () => {
      window.clearTimeout(weatherTimer)
      routeAbortRef.current?.abort()
      searchMarkerRef.current?.remove()
      companyMarkerRef.current?.remove()
      userMarkerRef.current?.remove()
      searchMarkerRef.current = null
      companyMarkerRef.current = null
      userMarkerRef.current = null
      map.remove()
      mapRef.current = null
    }
    // Map instance is created once; latest theme/language/address values are read from refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    themeRef.current = theme
    const map = mapRef.current
    if (!map) return
    if (viewMode !== 'roadmap') return
    const nextKey = theme === 'dark' ? 'dark' : 'light'
    if (styleKeyRef.current === nextKey) return
    styleKeyRef.current = nextKey
    map.setStyle(STYLES[nextKey])
  }, [theme, viewMode])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (viewMode === 'roadmap') {
      const nextKey = themeRef.current === 'dark' ? 'dark' : 'light'
      if (styleKeyRef.current === nextKey) return
      styleKeyRef.current = nextKey
      map.setStyle(STYLES[nextKey])
      return
    }
    if (styleKeyRef.current === viewMode) return
    styleKeyRef.current = viewMode
    map.setStyle(RASTER_STYLES[viewMode])
  }, [viewMode])

  useEffect(() => {
    if (!address) return undefined
    const controller = new AbortController()
    geocode(address, language, controller.signal)
      .then((places) => {
        if (!controller.signal.aborted && places[0]) {
          placeSearchResult(places[0], true, { isCompany: true })
          if (userPointRef.current) drawRoute(userPointRef.current, [Number(places[0].lon), Number(places[0].lat)])
        }
      })
      .catch(() => {})
    return () => controller.abort()
    // Only resolve the confirmed business address when it is provided.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, language])

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) {
      setResults([])
      setSearchLoading(false)
      setSearchError(false)
      setShowResults(false)
      setActiveIndex(-1)
      return undefined
    }

    setSearchLoading(true)
    setSearchError(false)
    setActiveIndex(-1)
    let controller
    const timer = window.setTimeout(async () => {
      controller = new AbortController()
      try {
        const places = await geocode(term, language, controller.signal)
        setResults(places)
        setShowResults(true)
      } catch (error) {
        if (error?.name !== 'AbortError') {
          setResults([])
          setSearchError(true)
          setShowResults(true)
        }
      } finally {
        if (!controller.signal.aborted) setSearchLoading(false)
      }
    }, 350)

    return () => {
      window.clearTimeout(timer)
      controller?.abort()
    }
  }, [query, language])

  const handleSearchSubmit = async (event) => {
    event.preventDefault()
    const term = query.trim()
    if (!term) return

    const selected = results[activeIndex] || results[0]
    if (selected) {
      chooseResult(selected)
      return
    }

    setSearchLoading(true)
    setSearchError(false)
    try {
      const places = await geocode(term, language)
      setResults(places)
      setShowResults(true)
      if (places[0]) chooseResult(places[0])
    } catch {
      setSearchError(true)
      setShowResults(true)
    } finally {
      setSearchLoading(false)
    }
  }

  const handleSearchKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      if (!results.length) return
      event.preventDefault()
      setShowResults(true)
      setActiveIndex((index) => (index + 1) % results.length)
    } else if (event.key === 'ArrowUp') {
      if (!results.length) return
      event.preventDefault()
      setShowResults(true)
      setActiveIndex((index) => (index <= 0 ? results.length - 1 : index - 1))
    } else if (event.key === 'Escape') {
      setShowResults(false)
      setActiveIndex(-1)
    }
  }

  const WeatherIcon = weatherIconFor(weather.code)
  const term = query.trim()
  const resultsOpen = showResults && term.length >= 2
  const showEmptyResults = resultsOpen && !searchLoading && !searchError && results.length === 0

  return (
    <div className={`map-panel${mapFailed ? ' is-unavailable' : ''}`} role="region" aria-label={t('mapRegionLabel')}>
      {mapFailed ? (
        <div className="map-fallback" aria-label={t('mapUnavailable')} role="alert">
          <MapPin size={22} aria-hidden="true" />
        </div>
      ) : (
        <>
          <div ref={mapContainerRef} className="map-canvas" />

          <div className="map-search-shell" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setShowResults(false) }}>
            <form className="map-search" role="search" onSubmit={handleSearchSubmit}>
              <button className="map-search-submit" type="submit" aria-label={t('mapSearch')} title={t('mapSearch')}>
                <Search size={17} aria-hidden="true" />
              </button>
              <input
                ref={searchInputRef}
                type="search"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={resultsOpen}
                aria-controls="map-search-results"
                aria-label={t('mapSearch')}
                aria-activedescendant={activeIndex >= 0 ? `map-search-option-${activeIndex}` : undefined}
                placeholder={t('mapSearchPlaceholder')}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onFocus={() => { if (term.length >= 2) setShowResults(true) }}
                onKeyDown={handleSearchKeyDown}
                autoComplete="off"
                spellCheck="false"
              />
              {searchLoading && <LoaderCircle className="is-spinning map-search-spinner" size={16} aria-hidden="true" />}
              {query && (
                <button className="map-search-clear" type="button" onClick={clearSearch} aria-label={t('mapSearchClear')} title={t('mapSearchClear')}>
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </form>

            {resultsOpen && (
              <div className="map-search-results" id="map-search-results" role="listbox" aria-label={t('mapSearchResults')}>
                {searchLoading && <p className="map-search-state">{t('mapSearchLoading')}</p>}
                {!searchLoading && searchError && <p className="map-search-state is-error">{t('mapSearchError')}</p>}
                {showEmptyResults && <p className="map-search-state">{t('mapSearchNoResults')}</p>}
                {!searchLoading && !searchError && results.map((result, index) => {
                  const { title, subtitle } = splitPlaceName(result.display_name)
                  return (
                    <button
                      key={`${result.place_id}-${index}`}
                      id={`map-search-option-${index}`}
                      className={`map-search-result${index === activeIndex ? ' is-active' : ''}`}
                      type="button"
                      role="option"
                      aria-selected={index === activeIndex}
                      onMouseEnter={() => setActiveIndex(index)}
                      onClick={() => chooseResult(result)}
                    >
                      <MapPin size={15} aria-hidden="true" />
                      <span>
                        <strong>{title}</strong>
                        {subtitle && <small>{subtitle}</small>}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          <div className="map-controls" role="group" aria-label={t('mapRegionLabel')}>
            <div className="map-control-group map-view-modes" aria-label={t('mapViewLabel') || 'Map view'}>
              {[
                ['roadmap', t('mapViewRoadmap')],
                ['satellite', t('mapViewSatellite')],
                ['terrain', t('mapViewTerrain')],
              ].map(([mode, label]) => (
                <button
                  key={mode}
                  className={`map-control-button map-view-button${viewMode === mode ? ' is-active' : ''}`}
                  type="button"
                  aria-pressed={viewMode === mode}
                  onClick={() => setViewMode(mode)}
                  title={label}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="map-control-group">
              <button
                className={`map-control-button${isGlobe ? ' is-active' : ''}`}
                type="button"
                aria-label={t('mapGlobeToggle')}
                aria-pressed={isGlobe}
                title={t('mapGlobeToggle')}
                onClick={toggleGlobe}
              >
                <Globe size={19} aria-hidden="true" />
              </button>
              <button
                className="map-control-button"
                type="button"
                aria-label={locating ? t('mapLocating') : t('mapLocate')}
                title={locating ? t('mapLocating') : t('mapLocate')}
                onClick={locateUser}
                disabled={locating}
              >
                {locating ? <LoaderCircle className="is-spinning" size={19} aria-hidden="true" /> : <Navigation size={19} aria-hidden="true" />}
              </button>
            </div>
            <button
              className={`map-control-button map-control-3d${is3D ? ' is-active' : ''}`}
              type="button"
              aria-label={t('map3dToggle')}
              aria-pressed={is3D}
              title={t('map3dToggle')}
              onClick={toggle3D}
            >
              3D
            </button>
            <button className="map-compass" type="button" onClick={resetNorth} aria-label={t('mapResetNorth')} title={t('mapResetNorth')}>
              <span className="map-compass-dial" ref={compassDialRef}>
                <span className="map-compass-needle" aria-hidden="true" />
                <span className="map-compass-letter" aria-hidden="true">N</span>
              </span>
            </button>
          </div>

          <div className="map-weather" aria-label={`${t('mapWeatherLabel')}: ${weather.temp == null ? '--' : weather.temp}°`} title={`${t('mapWeatherLabel')}: ${weather.temp == null ? '--' : weather.temp}°`}>
            <WeatherIcon size={19} aria-hidden="true" />
            <span>{weather.temp == null ? '--°' : `${weather.temp}°`}</span>
          </div>
          {routeStatus && <p className="map-route-status" role="status" aria-live="polite">{routeStatus}</p>}
        </>
      )}
    </div>
  )
}
