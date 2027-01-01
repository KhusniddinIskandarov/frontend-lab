import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:http'
import { createStore, apiHandler, validWorkspace } from './store.js'
import { initialData } from '../src/lib.js'

test('SQLite preserves edits and deletions across reopening; rejects stale writes', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lab-db-'))
  const file = join(dir, 'test.sqlite')
  let store = createStore(file)
  try {
    assert.deepEqual(store.read(), { revision: 0, data: null })
    const data = structuredClone(initialData)
    assert.equal(store.write(0, data).status, 200)
    data.tasks[0].title = 'Renamed task'
    data.tasks.pop()
    data.people.push({ id: 'p1', name: 'Ali', role: 'Developer' })
    data.events.push({ id: 'e1', title: 'Review', date: '2027-01-02', host: 'Ali' })
    data.articles[0].body = 'Edited'
    assert.equal(store.write(1, data).status, 200)
    assert.equal(store.write(1, initialData).status, 409)
    store.close(); store = createStore(file)
    assert.deepEqual(store.read(), { revision: 2, data })
    assert.equal(store.write(2, { ...data, tasks: [{ id: 'bad' }] }).status, 400)
    assert.equal(store.read().revision, 2)
  } finally { store.close(); rmSync(dir, { recursive: true, force: true }) }
})

test('HTTP API persists JSON and rejects cross-origin or invalid writes', async () => {
  const store = createStore(':memory:')
  const handler = apiHandler(store)
  const server = createServer((req, res) => handler(req, res, () => { res.writeHead(404); res.end() }))
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const url = `http://127.0.0.1:${server.address().port}/api/workspace`
  const put = (body, headers = {}) => fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) })
  try {
    assert.deepEqual(await (await fetch(url)).json(), { revision: 0, data: null })
    assert.equal((await put({ revision: 0, data: initialData }, { Origin: 'https://example.com' })).status, 403)
    assert.equal((await put({ revision: 0, data: {} })).status, 400)
    assert.equal((await put({ revision: 0, data: initialData })).status, 200)
    assert.equal((await put({ revision: 0, data: initialData })).status, 409)
    assert.deepEqual((await (await fetch(url)).json()).data, initialData)
    assert.equal(validWorkspace({ ...initialData, city: { name: 'X', latitude: 100, longitude: 0 } }), false)
  } finally {
    await new Promise(resolve => server.close(resolve))
    store.close()
  }
})
