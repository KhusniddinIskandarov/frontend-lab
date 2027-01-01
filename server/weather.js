// Only these fixed Open-Meteo endpoints are reachable through the local API.
export function weatherHandler(fetchUpstream = fetch) {
  return async function handle(req, res, next) {
    const url = new URL(req.url, 'http://localhost')
    const routes = ['/api/weather/forecast', '/api/weather/search']
    if (!routes.includes(url.pathname)) return next()
    const reply = (status, data) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      res.end(JSON.stringify(data))
    }
    if (req.method !== 'GET') return reply(405, { error: 'Method not allowed' })
    let upstream
    if (url.pathname === routes[0]) {
      const lat = url.searchParams.get('latitude'), lon = url.searchParams.get('longitude')
      if (!lat || !lon || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lon)) ||
          Math.abs(Number(lat)) > 90 || Math.abs(Number(lon)) > 180) return reply(400, { error: 'Invalid coordinates' })
      upstream = new URL('https://api.open-meteo.com/v1/forecast')
      upstream.search = new URLSearchParams({
        latitude: lat, longitude: lon, current: 'temperature_2m,weather_code,wind_speed_10m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min', timezone: 'auto', forecast_days: '5',
      })
    } else {
      const name = url.searchParams.get('name')?.trim()
      if (!name || name.length > 100) return reply(400, { error: 'Invalid city name' })
      upstream = new URL('https://geocoding-api.open-meteo.com/v1/search')
      upstream.search = new URLSearchParams({ name, count: '5', language: 'en', format: 'json' })
    }
    try {
      const response = await fetchUpstream(upstream, { signal: AbortSignal.timeout(12000) })
      if (!response.ok) return reply(502, { error: 'Weather service unavailable' })
      return reply(200, await response.json())
    } catch {
      return reply(502, { error: 'Weather service unavailable' })
    }
  }
}
