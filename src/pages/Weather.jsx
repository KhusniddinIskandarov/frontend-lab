import React, { useEffect, useRef, useState } from 'react'
import { Icon } from '../Icons'
import { formatDate, weatherLabel } from '../lib'
import { PageHeading } from '../components/WorkspaceUI'

export default function Weather({ city, setCity }) {
  const [forecast, setForecast] = useState(null)
  const [status, setStatus] = useState('loading')
  const [query, setQuery] = useState('')
  const [searchStatus, setSearchStatus] = useState('idle')
  const [results, setResults] = useState([])
  const [refresh, setRefresh] = useState(0)
  const searchRequest = useRef(null)
  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading'); setForecast(null)
    const params = new URLSearchParams({ latitude: city.latitude, longitude: city.longitude })
    fetch('/api/weather/forecast?' + params, { signal: controller.signal })
      .then(r => { if (!r.ok) throw Error(); return r.json() })
      .then(j => {
        if (!Number.isFinite(j.current?.temperature_2m) || !Array.isArray(j.daily?.time)) throw Error()
        setForecast(j); setStatus('ready')
      })
      .catch(e => { if (e.name !== 'AbortError') setStatus('error') })
    return () => controller.abort()
  }, [city.latitude, city.longitude, refresh])
  useEffect(() => () => searchRequest.current?.abort(), [])
  async function search(e) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    searchRequest.current?.abort()
    const controller = new AbortController()
    searchRequest.current = controller
    setSearchStatus('loading'); setResults([])
    try {
      const r = await fetch('/api/weather/search?' + new URLSearchParams({ name: q }), { signal: controller.signal })
      if (!r.ok) throw Error()
      const j = await r.json()
      if (controller.signal.aborted) return
      const hits = Array.isArray(j.results) ? j.results.filter(h => Number.isFinite(h.latitude) && Number.isFinite(h.longitude)) : []
      setResults(hits); setSearchStatus(hits.length ? 'results' : 'empty')
    } catch (e) { if (e.name !== 'AbortError') setSearchStatus('error') }
  }
  function choose(hit) {
    setCity({ name: hit.name, country: hit.country || '', admin1: hit.admin1 || '', latitude: hit.latitude, longitude: hit.longitude })
    setQuery(''); setResults([]); setSearchStatus('idle'); setRefresh(n => n + 1)
  }
  return <>
    <PageHeading eyebrow="CONDITIONS" title="Weather" text="Live weather and a five-day outlook, powered by Open-Meteo."/>
    <form className="weather-search" onSubmit={search}>
      <div className="search-box"><Icon name="search" size={18}/><input aria-label="City name" placeholder="Search for a city..." maxLength={100} value={query} onChange={e => {
        searchRequest.current?.abort(); setQuery(e.target.value); setResults([]); setSearchStatus('idle')
      }} required/></div>
      <button className="btn" disabled={searchStatus === 'loading'}>Search</button>
    </form>
    <div aria-live="polite">
      {searchStatus === 'loading' && <p className="muted">Searching…</p>}
      {searchStatus === 'empty' && <p className="muted">No matching city found.</p>}
      {searchStatus === 'error' && <p role="alert" className="field-error">City search is unavailable. Please try again.</p>}
      {searchStatus === 'results' && <ul className="city-results" aria-label="Matching cities">
        {results.map((hit, i) => <li key={hit.id || i}><button type="button" onClick={() => choose(hit)}>
          <Icon name="pin" size={18}/><span>{[hit.name, hit.admin1, hit.country].filter(Boolean).join(', ')}</span><Icon name="arrow" size={16}/>
        </button></li>)}
      </ul>}
    </div>
    <section className="weather-panel"><div className="eyebrow light"><Icon name="pin" size={16}/> {[city.name, city.admin1, city.country].filter(Boolean).join(', ')}</div>
      {status === 'loading' && <p role="status">Loading forecast…</p>}
      {status === 'error' && <><p role="alert">Forecast unavailable. Check your connection and retry.</p><button className="hero-btn" onClick={() => setRefresh(v => v + 1)}><Icon name="refresh" size={17}/> Retry</button></>}
      {forecast && <><div className="temperature">{Math.round(forecast.current.temperature_2m)}°C</div><p>{weatherLabel(forecast.current.weather_code)} · Wind {Math.round(forecast.current.wind_speed_10m)} km/h</p></>}
    </section>
    {forecast && <><div className="section-heading"><h2>Five-day outlook</h2></div><div className="forecast-grid">{forecast.daily.time.map((day, i) =>
      <div className="panel forecast-day" key={day}><strong>{formatDate(day)}</strong><Icon name="cloud" size={25}/>
        <span>{weatherLabel(forecast.daily.weather_code?.[i])}</span>
        <b>{Math.round(forecast.daily.temperature_2m_max?.[i])}° / {Math.round(forecast.daily.temperature_2m_min?.[i])}°</b>
      </div>)}</div></>}
  </>
}
