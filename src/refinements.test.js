import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { filterArticles, savePerson, removePerson } from './lib.js'
import { weatherHandler } from '../server/weather.js'

test('article search includes body and respects category', () => {
  const articles = [
    { id: 'a', title: 'State', category: 'React', body: 'A useful reducer' },
    { id: 'b', title: 'Reducer', category: 'Patterns', body: 'A pattern' },
  ]
  assert.deepEqual(filterArticles(articles, ' REDUCER ', 'React').map(a => a.id), ['a'])
  assert.deepEqual(filterArticles(articles, 'reducer').map(a => a.id), ['a', 'b'])
})

test('host IDs avoid changing another person with the same name', () => {
  const data = { people: [{ id: 'a', name: 'Ali', role: 'Dev' }, { id: 'b', name: 'Ali', role: 'QA' }],
    events: [{ id: 'e', title: 'Review', date: '2027-01-01', hostId: 'b', host: 'Ali' }] }
  const changed = savePerson(data, { id: 'a', name: 'Vali', role: 'Dev' })
  assert.equal(changed.events[0].hostId, 'b')
  assert.equal(removePerson(changed, 'b').events[0].hostId, '')
})

test('city search requests multiple disambiguated results from the fixed provider', async () => {
  let upstream
  const handler = weatherHandler(async url => {
    upstream = url
    return { ok: true, json: async () => ({ results: [{ name: 'London', admin1: 'England' }] }) }
  })
  const server = createServer((req, res) => handler(req, res, () => { res.writeHead(404); res.end() }))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  try {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api/weather/search?name=London')
    assert.equal(response.status, 200)
    assert.equal((await response.json()).results[0].admin1, 'England')
    assert.equal(upstream.hostname, 'geocoding-api.open-meteo.com')
    assert.equal(upstream.searchParams.get('count'), '5')
  } finally { await new Promise(resolve => server.close(resolve)) }
})
