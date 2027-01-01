import { DatabaseSync } from 'node:sqlite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const kinds = ['tasks', 'articles', 'events', 'people']
const fields = {
  tasks: ['id', 'title', 'priority'],
  articles: ['id', 'title', 'category', 'body'],
  events: ['id', 'title', 'date'],
  people: ['id', 'name', 'role'],
}

export function validWorkspace(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return false
  if (Object.keys(data).some(k => ![...kinds, 'city'].includes(k))) return false
  for (const kind of kinds) {
    if (!Array.isArray(data[kind]) || data[kind].length > 5000) return false
    const ids = new Set()
    for (const item of data[kind]) {
      if (!item || !fields[kind].every(k => typeof item[k] === 'string') ||
          !item.id || ids.has(item.id) ||
          (kind === 'tasks' && typeof item.done !== 'boolean')) return false
      ids.add(item.id)
    }
  }
  const c = data.city
  return !!c && typeof c.name === 'string' && Number.isFinite(c.latitude) &&
    Number.isFinite(c.longitude) && Math.abs(c.latitude) <= 90 && Math.abs(c.longitude) <= 180
}

export function createStore(filename = process.env.LAB_DATABASE || resolve('.data/frontend-lab.sqlite')) {
  if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true })
  const db = new DatabaseSync(filename)
  db.exec(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, city TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS entries (kind TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL, payload TEXT NOT NULL, PRIMARY KEY(kind,id));`)
  const meta = db.prepare('SELECT revision, city FROM workspace WHERE id=1')
  const entries = db.prepare('SELECT kind, payload FROM entries ORDER BY kind, position')
  const insert = db.prepare('INSERT INTO entries(kind,id,position,payload) VALUES(?,?,?,?)')
  const setMeta = db.prepare('INSERT INTO workspace(id,revision,city) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET revision=excluded.revision, city=excluded.city')
  function read() {
    const row = meta.get()
    if (!row) return { revision: 0, data: null }
    const data = { tasks: [], articles: [], events: [], people: [], city: JSON.parse(row.city) }
    for (const entry of entries.all()) data[entry.kind].push(JSON.parse(entry.payload))
    return { revision: row.revision, data }
  }
  function write(expected, data) {
    if (!Number.isSafeInteger(expected) || expected < 0 || !validWorkspace(data)) return { status: 400 }
    db.exec('BEGIN IMMEDIATE')
    try {
      const revision = meta.get()?.revision ?? 0
      if (revision !== expected) { db.exec('ROLLBACK'); return { status: 409 } }
      db.exec('DELETE FROM entries')
      for (const kind of kinds) data[kind].forEach((item, i) => insert.run(kind, item.id, i, JSON.stringify(item)))
      setMeta.run(revision + 1, JSON.stringify(data.city))
      db.exec('COMMIT')
      return { status: 200, revision: revision + 1 }
    } catch (error) { db.exec('ROLLBACK'); throw error }
  }
  return { read, write, close: () => db.close() }
}

export function apiHandler(store) {
  return async function handle(req, res, next) {
    if (new URL(req.url, 'http://localhost').pathname !== '/api/workspace') return next()
    const reply = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
      res.end(JSON.stringify(body))
    }
    try {
      if (req.method === 'GET') return reply(200, store.read())
      if (req.method !== 'PUT') return reply(405, { error: 'Method not allowed' })
      // Local-only API: reject cross-origin browser writes and non-JSON requests.
      if (req.headers.origin) {
        let origin
        try { origin = new URL(req.headers.origin) } catch { return reply(403, { error: 'Invalid origin' }) }
        if (origin.host !== req.headers.host) return reply(403, { error: 'Cross-origin write rejected' })
      }
      if (req.headers['sec-fetch-site'] === 'cross-site') return reply(403, { error: 'Cross-site write rejected' })
      if (!req.headers['content-type']?.toLowerCase().startsWith('application/json')) return reply(415, { error: 'JSON required' })
      let size = 0
      const chunks = []
      for await (const chunk of req) {
        size += chunk.length
        if (size > 2_000_000) return reply(413, { error: 'Workspace too large' })
        chunks.push(chunk)
      }
      let body
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { return reply(400, { error: 'Invalid JSON' }) }
      if (!body || typeof body !== 'object') return reply(400, { error: 'Invalid request' })
      const result = store.write(body.revision, body.data)
      return reply(result.status, result.status === 200 ? { revision: result.revision } : { error: result.status === 409 ? 'Revision conflict' : 'Invalid workspace' })
    } catch (error) {
      console.error('Workspace API:', error.message)
      if (!res.headersSent) reply(500, { error: 'Database operation failed' })
    }
  }
}
