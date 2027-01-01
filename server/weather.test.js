import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { weatherHandler } from './weather.js'

test('weather API uses fixed upstream endpoints and handles invalid input and failures', async () => {
  const calls = []
  const handler = weatherHandler(async url => {
    calls.push(url)
    if (url.searchParams.get('name') === 'fail') throw Error('offline')
    return { ok: true, json: async () => ({ ok: true }) }
  })
  const server = createServer((req, res) => handler(req, res, () => { res.writeHead(404); res.end() }))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  try {
    assert.equal((await fetch(base + '/api/weather/forecast?latitude=91&longitude=0')).status, 400)
    assert.equal((await fetch(base + '/api/weather/forecast?latitude=41&longitude=69')).status, 200)
    assert.equal(calls[0].hostname, 'api.open-meteo.com')
    assert.equal(calls[0].searchParams.get('forecast_days'), '5')
    assert.equal((await fetch(base + '/api/weather/search?name=London')).status, 200)
    assert.equal(calls[1].hostname, 'geocoding-api.open-meteo.com')
    assert.equal((await fetch(base + '/api/weather/search?name=fail')).status, 502)
    assert.equal((await fetch(base + '/api/weather/search')).status, 400)
  } finally { await new Promise(resolve => server.close(resolve)) }
})
