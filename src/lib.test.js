import test from 'node:test'
import assert from 'node:assert/strict'
import { upsert, removeItem, readStore, loadWorkspace, initialData, taskStats, weatherLabel, formatDate, savePerson, removePerson } from './lib.js'

test('upsert creates and updates without mutating input', () => {
  const items = [{ id: '1', title: 'old' }]
  assert.deepEqual(upsert(items, { id: '1', title: 'new' }), [{ id: '1', title: 'new' }])
  assert.equal(items[0].title, 'old')
  assert.equal(upsert(items, { id: '2' }).length, 2)
})
test('remove and task stats', () => {
  assert.deepEqual(removeItem([{ id: '1' }, { id: '2' }], '1'), [{ id: '2' }])
  assert.deepEqual(taskStats([{ done: true }, { done: false }]), { total: 2, done: 1, open: 1, percent: 50 })
  assert.equal(taskStats([]).percent, 0)
})
test('storage recovers from invalid data and preserves empty lists', () => {
  assert.deepEqual(readStore({ getItem: () => '{' }), initialData)
  assert.deepEqual(readStore({ getItem: () => JSON.stringify({ tasks: [] }) }).tasks, [])
  assert.deepEqual(readStore({ getItem: () => { throw Error('unavailable') } }), initialData)
})
test('weather and date labels', () => {
  assert.equal(weatherLabel(0), 'Clear sky')
  assert.equal(weatherLabel(61), 'Rain')
  assert.equal(weatherLabel(95), 'Thunderstorm')
  assert.equal(formatDate('bad'), 'Invalid date')
})

test('unreadable and newer storage is never marked writable', () => {
  for (const raw of ['{', 'null', '[]', '{"tasks":[{"id":"x"}]}', '{"futureVersion":2}']) {
    assert.equal(loadWorkspace({ getItem: () => raw }).writable, false)
  }
  assert.equal(loadWorkspace({ getItem: () => null }).writable, true)
  assert.equal(loadWorkspace({ getItem: () => JSON.stringify(initialData) }).writable, true)
  assert.equal(loadWorkspace({ getItem: () => { throw Error('unavailable') } }).writable, false)
})

test('renaming or removing a person updates event hosts', () => {
  const data = { ...structuredClone(initialData), people: [{ id: 'p', name: 'Ali', role: 'Dev' }], events: [{ id: 'e', title: 'Review', date: '2027-01-01', host: 'Ali' }] }
  const renamed = savePerson(data, { id: 'p', name: 'Vali', role: 'Dev' })
  assert.equal(renamed.events[0].host, 'Vali')
  assert.equal(removePerson(renamed, 'p').events[0].host, '')
  assert.equal(data.events[0].host, 'Ali')
})

test('event hosts keep stable IDs when people share a name', () => {
  const data = { ...structuredClone(initialData), people: [
    { id: 'p1', name: 'Ali', role: 'Dev' }, { id: 'p2', name: 'Ali', role: 'QA' },
  ], events: [{ id: 'e', title: 'Review', date: '2027-01-01', hostId: 'p2', host: 'Ali' }] }
  const renamed = savePerson(data, { id: 'p1', name: 'Vali', role: 'Dev' })
  assert.equal(renamed.events[0].host, 'Ali')
  assert.equal(removePerson(renamed, 'p1').events[0].hostId, 'p2')
  assert.equal(removePerson(renamed, 'p2').events[0].hostId, '')
})
