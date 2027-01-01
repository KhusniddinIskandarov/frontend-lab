import React, { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Dialog } from './WorkspaceUI'
import { Icon } from '../Icons'
import { modules } from '../lib'

export function launcherEntries(data, query = '') {
  const entries = [
    { id: 'overview', label: 'Overview', detail: 'Workspace home', path: '/', icon: 'grid' },
    ...modules.map(m => ({ id: m.id, label: m.label, detail: m.description, path: '/' + m.id, icon: m.icon })),
    ...data.tasks.map(t => ({ id: 'task-' + t.id, label: t.title, detail: 'Task · ' + t.priority, path: '/tasks', icon: 'check' })),
    ...data.articles.map(a => ({ id: 'article-' + a.id, label: a.title, detail: 'Article · ' + a.category, path: '/articles/' + encodeURIComponent(a.id), icon: 'book' })),
    ...data.events.map(e => ({ id: 'event-' + e.id, label: e.title, detail: 'Event · ' + (e.date || ''), path: '/events', icon: 'calendar' })),
    ...data.people.map(p => ({ id: 'person-' + p.id, label: p.name, detail: 'Person · ' + (p.role || ''), path: '/people', icon: 'users' })),
  ]
  const q = query.trim().toLocaleLowerCase()
  return q ? entries.filter(e => (e.label + ' ' + e.detail).toLocaleLowerCase().includes(q)) : entries.slice(0, modules.length + 1)
}

export default function WorkspaceLauncher({ data, onClose }) {
  const input = React.useRef(null)
  React.useEffect(() => { input.current?.focus() }, [])
  const [query, setQuery] = React.useState('')
  const navigate = useNavigate()
  const entries = useMemo(() => launcherEntries(data, query).slice(0, 12), [data, query])
  return <Dialog title="Search workspace" onClose={onClose}>
    <div className="launcher-input"><Icon name="search"/><input ref={input} aria-label="Search workspace" placeholder="Find a page, task or article…" value={query}
      onChange={e => setQuery(e.target.value)} onKeyDown={e => {
        if (e.key === 'Enter' && entries[0]) { e.preventDefault(); navigate(entries[0].path); onClose() }
      }}/><kbd>↵</kbd></div>
    <p className="launcher-caption">{query ? 'Search results' : 'Quick navigation'}</p>
    {entries.length ? <div className="launcher-results">{entries.map(e => <Link key={e.id} to={e.path} onClick={onClose}>
      <span className="launcher-icon"><Icon name={e.icon} size={18}/></span><span><strong>{e.label}</strong><small>{e.detail}</small></span><Icon name="arrow" size={16}/>
    </Link>)}</div> : <p className="muted">No matching results.</p>}
  </Dialog>
}
