import { useCallback, useEffect, useRef, useState } from 'react'
import { initialData, loadWorkspace } from './lib'

const key = 'frontend-lab:v1'
function cache(data) {
  try { localStorage.setItem(key, JSON.stringify(data)) } catch { /* SQLite remains authoritative. */ }
}
async function request(method = 'GET', body) {
  const response = await fetch('/api/workspace', {
    method, cache: 'no-store',
    ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
  })
  if (!response.ok) {
    const error = new Error(response.status === 409 ? 'Another tab changed the workspace.' : 'Database request failed.')
    error.conflict = response.status === 409
    throw error
  }
  return response.json()
}

export function useWorkspace() {
  const [data, setData] = useState(() => structuredClone(initialData))
  const [status, setStatus] = useState('loading')
  const current = useRef(data)
  const revision = useRef(0)
  const busy = useRef(false)
  const apply = useCallback((value) => { current.current = value; setData(value) }, [])

  const load = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setStatus('loading')
    try {
      let result = await request()
      if (!result.data) {
        let old
        try { old = loadWorkspace(localStorage) } catch { old = { writable: false } }
        if (!old.writable) { setStatus('migration-error'); return }
        try {
          const saved = await request('PUT', { revision: 0, data: old.data })
          result = { revision: saved.revision, data: old.data }
        } catch (error) {
          if (!error.conflict) throw error
          result = await request()
        }
      }
      if (!result.data) throw new Error('No workspace')
      revision.current = result.revision
      apply(result.data); cache(result.data); setStatus('ready')
    } catch { setStatus('offline') }
    finally { busy.current = false }
  }, [apply])

  useEffect(() => { void load() }, [load])
  const persist = useCallback(async (value) => {
    if (busy.current) return
    busy.current = true
    setStatus('saving')
    try {
      const result = await request('PUT', { revision: revision.current, data: value })
      revision.current = result.revision
      cache(value); setStatus('ready')
    } catch (error) { setStatus(error.conflict ? 'conflict' : 'save-error') }
    finally { busy.current = false }
  }, [])
  const update = useCallback((fn) => {
    if (busy.current) return
    const value = fn(current.current)
    apply(value)
    void persist(value)
  }, [apply, persist])

  useEffect(() => {
    if (!['saving', 'save-error', 'conflict'].includes(status)) return
    const warn = event => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [status])

  const backup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(current.current, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'frontend-lab-backup.json'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return { data, status, update, load, retry: () => persist(current.current), backup }
}
