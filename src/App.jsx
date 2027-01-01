import React, { useEffect, useRef, useState } from 'react'
import { NavLink, Link, Routes, Route, useParams, useLocation } from 'react-router-dom'
import { Icon, LabMark } from './Icons'
import { modules, initialData, makeId, readStore, upsert, removeItem, formatDate, weatherLabel, taskStats } from './lib'

export default function App() {
  const [data, setData] = useState(() => { try { return readStore(window.localStorage) } catch { return structuredClone(initialData) } })
  const [storageError, setStorageError] = useState(false)
  const [menu, setMenu] = useState(false)
  const location = useLocation()
  useEffect(() => {
    try { localStorage.setItem('frontend-lab:v1', JSON.stringify(data)); setStorageError(false) }
    catch { setStorageError(true) }
  }, [data])
  const change = (key, fn) => setData(prev => ({ ...prev, [key]: fn(prev[key]) }))
  const save = (key, item) => change(key, list => upsert(list, item))
  const remove = (key, id) => change(key, list => removeItem(list, id))
  const setCity = city => setData(prev => ({ ...prev, city }))
  const nav = <>
    <NavLink to="/" end className={({isActive}) => 'nav-link ' + (isActive ? 'active' : '')} onClick={() => setMenu(false)}><Icon name="grid"/> Overview</NavLink>
    {modules.map(m => <NavLink key={m.id} to={'/' + m.id} className={({isActive}) => 'nav-link ' + (isActive ? 'active' : '')} onClick={() => setMenu(false)}><Icon name={m.icon}/> {m.label}</NavLink>)}
  </>
  return <div className="app-shell">
    <aside className={'sidebar ' + (menu ? 'menu-open' : '')}>
      <Link className="brand" to="/" onClick={() => setMenu(false)}><LabMark/><span><strong>React Frontend Lab</strong><small>WORKSPACE</small></span></Link>
      <div className="nav-caption">WORKSPACE</div>
      <nav aria-label="Workspace navigation">{nav}</nav>
      <div className="side-footer"><span className="status-dot"/> Local workspace <small>Data stays in this browser</small></div>
    </aside>
    {menu && <button aria-label="Close navigation" className="menu-backdrop" onClick={() => setMenu(false)}/>}
    <div className="main-area">
      <header className="topbar">
        <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMenu(!menu)}><Icon name="menu"/></button>
        <span className="top-label"><Icon name="layers" size={18}/> Workspace</span>
        <span className="local-pill"><span className="status-dot"/> Local mode</span>
      </header>
      <main className="content">
        {storageError && <p role="alert" className="notice">Browser storage is unavailable. Changes will only last for this session.</p>}
        <div className="page-enter" key={location.pathname}><Routes>
          <Route path="/" element={<Overview data={data}/>}/>
          <Route path="/weather" element={<Weather city={data.city} setCity={setCity}/>}/>
          <Route path="/tasks" element={<Tasks items={data.tasks} save={item => save('tasks', item)} remove={id => remove('tasks', id)}/>}/>
          <Route path="/articles" element={<Articles items={data.articles} save={item => save('articles', item)} remove={id => remove('articles', id)}/>}/>
          <Route path="/articles/:id" element={<ArticleDetail items={data.articles}/>}/>
          <Route path="/events" element={<Events items={data.events} people={data.people} save={item => save('events', item)} remove={id => remove('events', id)}/>}/>
          <Route path="/people" element={<People items={data.people} save={item => save('people', item)} remove={id => remove('people', id)}/>}/>
          <Route path="*" element={<Empty icon="grid" title="Page not found" text="This workspace page does not exist." action={<Link className="btn" to="/">Back to overview</Link>}/>}/>
        </Routes></div>
      </main>
    </div>
  </div>
}

function HeroArt() {
  const art = useRef(null)
  const tilt = e => {
    if (e.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width - .5
    const y = (e.clientY - box.top) / box.height - .5
    art.current?.style.setProperty('--tilt-x', (-y * 9) + 'deg')
    art.current?.style.setProperty('--tilt-y', (x * 12) + 'deg')
  }
  const reset = () => {
    art.current?.style.setProperty('--tilt-x', '0deg')
    art.current?.style.setProperty('--tilt-y', '0deg')
  }
  return <div className="hero-art" aria-hidden="true" onPointerMove={tilt} onPointerLeave={reset}>
    <div className="art-scene" ref={art}>
    <div className="mini-cube cube-one"><i/><i/><i/></div>
    <div className="mini-cube cube-two"><i/><i/><i/></div>
    <div className="orbit orbit-one"/><div className="orbit orbit-two"/>
    <div className="art-card art-back"><span/><span/><span/></div>
    <div className="art-card art-front"><div className="art-dots"><i/><i/><i/></div><div className="art-code">&lt; / &gt;</div><div className="art-line"/><div className="art-line short"/></div>
    <span className="art-spark">✦</span>
    </div>
  </div>
}

function Overview({ data }) {
  const stats = taskStats(data.tasks)
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow light"><span className="tiny-square"/> PERSONAL WORKSPACE</div>
        <h1>React Frontend Lab<span>.</span></h1>
        <p>One workspace for everyday development. Explore tools, organize work and keep your knowledge in one place.</p>
        <Link to="/tasks" className="hero-btn">Open task board <Icon name="arrow" size={18}/></Link>
      </div><HeroArt/>
    </section>
    <div className="section-heading"><div><div className="eyebrow">EXPLORE</div><h2>Workspace tools</h2></div><span className="count-badge">{modules.length} tools</span></div>
    <div className="module-grid">
      {modules.map(m => <Link to={'/' + m.id} className="module-card" key={m.id}>
        <div className={'module-icon ' + m.color}><Icon name={m.icon} size={23}/></div>
        <span className="card-arrow"><Icon name="arrow" size={18}/></span>
        <h3>{m.label}</h3><p>{m.description}</p>
      </Link>)}
    </div>
    <div className="section-heading"><div><div className="eyebrow">AT A GLANCE</div><h2>Workspace activity</h2></div></div>
    <div className="summary-grid">
      <section className="panel"><div className="panel-heading"><h3>Task progress</h3><Link to="/tasks" className="text-link">View tasks <Icon name="arrow" size={15}/></Link></div>
        <div className="progress-value">{stats.percent}% <small>complete</small></div>
        <div className="progress-track"><span style={{width: stats.percent + '%'}}/></div>
        <p className="muted">{stats.done} of {stats.total} tasks completed</p>
      </section>
      <section className="panel"><div className="panel-heading"><h3>Recent notes</h3><Link to="/articles" className="text-link">View all <Icon name="arrow" size={15}/></Link></div>
        {data.articles.length ? <div className="compact-list">{data.articles.slice(-2).reverse().map(a => <Link key={a.id} to={'/articles/' + a.id}><span>{a.title}</span><small>{a.category}</small></Link>)}</div> : <p className="muted">No notes yet.</p>}
      </section>
    </div>
  </>
}

function PageHeading({ eyebrow, title, text, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{text}</p></div>{action}</div>
}
function Empty({ icon, title, text, action }) {
  return <div className="empty"><div className="empty-icon"><Icon name={icon} size={25}/></div><h3>{title}</h3><p>{text}</p>{action}</div>
}
function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => { const el = ref.current; el.showModal(); return () => { if (el.open) el.close() } }, [])
  return <dialog ref={ref} className="dialog" onCancel={onClose} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="dialog-header"><h2>{title}</h2><button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><Icon name="close"/></button></div>
    {children}
  </dialog>
}
function Field({ label, children }) { return <label className="field"><span>{label}</span>{children}</label> }
function FormDialog({ title, onClose, onSubmit, children }) {
  return <Dialog title={title} onClose={onClose}><form onSubmit={e => { e.preventDefault(); onSubmit(new FormData(e.currentTarget)); onClose() }}>
    <div className="form-fields">{children}</div>
    <div className="dialog-actions"><button className="btn-secondary" type="button" onClick={onClose}>Cancel</button><button className="btn" type="submit">Save</button></div>
  </form></Dialog>
}
function RowActions({ onEdit, onDelete, label }) {
  return <div className="row-actions"><button className="icon-button" aria-label={'Edit ' + label} onClick={onEdit}><Icon name="edit" size={17}/></button>
    <button className="icon-button danger" aria-label={'Delete ' + label} onClick={() => { if (window.confirm('Delete ' + label + '?')) onDelete() }}><Icon name="trash" size={17}/></button></div>
}
function AddButton({ onClick, children }) { return <button className="btn" onClick={onClick}><Icon name="plus" size={18}/>{children}</button> }

function Tasks({ items, save, remove }) {
  const [edit, setEdit] = useState(null)
  const [filter, setFilter] = useState('All')
  const stats = taskStats(items)
  const shown = items.filter(t => filter === 'All' || (filter === 'Done' ? t.done : !t.done))
  return <>
    <PageHeading eyebrow="PLANNING" title="Task board" text="Manage the work that moves your projects forward." action={<AddButton onClick={() => setEdit({})}>New task</AddButton>}/>
    <div className="metric-row"><span><b>{stats.total}</b> total</span><span><b>{stats.open}</b> open</span><span><b>{stats.done}</b> completed</span></div>
    <div className="tabs">{['All','Open','Done'].map(f => <button className={filter === f ? 'selected' : ''} onClick={() => setFilter(f)} key={f}>{f}</button>)}</div>
    <div className="list-panel">{shown.length ? shown.map(t => <div className="list-row" key={t.id}>
      <label className="task-label"><input type="checkbox" checked={!!t.done} onChange={() => save({...t, done: !t.done})}/><span className={t.done ? 'completed' : ''}>{t.title}</span></label>
      <div className="row-end"><span className={'priority ' + t.priority?.toLowerCase()}>{t.priority}</span><RowActions label={t.title} onEdit={() => setEdit(t)} onDelete={() => remove(t.id)}/></div>
    </div>) : <Empty icon="check" title="No tasks here" text="Add a task or choose another filter."/>}</div>
    {edit && <FormDialog title={edit.id ? 'Edit task' : 'New task'} onClose={() => setEdit(null)} onSubmit={f => save({id: edit.id || makeId(), title: f.get('title').trim(), priority: f.get('priority'), done: edit.done || false})}>
      <Field label="Task name"><input name="title" required maxLength="120" defaultValue={edit.title || ''} placeholder="What needs doing?"/></Field>
      <Field label="Priority"><select name="priority" defaultValue={edit.priority || 'Medium'}>{['Low','Medium','High'].map(p => <option key={p}>{p}</option>)}</select></Field>
    </FormDialog>}
  </>
}

function Articles({ items, save, remove }) {
  const [edit, setEdit] = useState(null)
  const [query, setQuery] = useState('')
  const shown = items.filter(a => (a.title + ' ' + a.category).toLowerCase().includes(query.toLowerCase()))
  return <>
    <PageHeading eyebrow="KNOWLEDGE" title="Articles" text="A searchable collection of practical notes." action={<AddButton onClick={() => setEdit({})}>New article</AddButton>}/>
    <div className="search-box"><Icon name="search" size={18}/><input aria-label="Search articles" placeholder="Search articles..." value={query} onChange={e => setQuery(e.target.value)}/></div>
    <div className="article-grid">{shown.map(a => <article className="panel article-card" key={a.id}>
      <span className="tag">{a.category}</span><h3><Link to={'/articles/' + a.id}>{a.title}</Link></h3><p>{a.body.slice(0,120)}{a.body.length > 120 ? '…' : ''}</p>
      <div className="panel-heading"><Link className="text-link" to={'/articles/' + a.id}>Read note <Icon name="arrow" size={15}/></Link><RowActions label={a.title} onEdit={() => setEdit(a)} onDelete={() => remove(a.id)}/></div>
    </article>)}</div>
    {!shown.length && <Empty icon="book" title="No articles found" text="Try another search or create a note."/>}
    {edit && <FormDialog title={edit.id ? 'Edit article' : 'New article'} onClose={() => setEdit(null)} onSubmit={f => save({id:edit.id || makeId(), title:f.get('title').trim(), category:f.get('category').trim(), body:f.get('body').trim()})}>
      <Field label="Title"><input name="title" required maxLength="120" defaultValue={edit.title || ''}/></Field>
      <Field label="Category"><input name="category" required maxLength="40" defaultValue={edit.category || ''}/></Field>
      <Field label="Article"><textarea name="body" required rows="7" defaultValue={edit.body || ''}/></Field>
    </FormDialog>}
  </>
}
function ArticleDetail({ items }) {
  const { id } = useParams()
  const article = items.find(a => a.id === id)
  return article ? <article className="panel reading"><Link to="/articles" className="text-link">← All articles</Link><div className="tag">{article.category}</div><h1>{article.title}</h1><div className="article-body">{article.body}</div></article> :
    <Empty icon="book" title="Article not found" text="This note may have been removed." action={<Link className="btn" to="/articles">All articles</Link>}/>
}

function Events({ items, people, save, remove }) {
  const [edit, setEdit] = useState(null)
  const sorted = [...items].sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time))
  return <>
    <PageHeading eyebrow="COORDINATION" title="Events" text="Schedule reviews, sessions and workshops." action={<AddButton onClick={() => setEdit({})}>New event</AddButton>}/>
    <div className="list-panel">{sorted.length ? sorted.map(e => <div className="list-row" key={e.id}>
      <div><h3>{e.title}</h3><p className="muted">{formatDate(e.date)} · {e.time || 'No time'} · {e.location || 'No location'}{e.host ? ' · ' + e.host : ''}</p></div>
      <RowActions label={e.title} onEdit={() => setEdit(e)} onDelete={() => remove(e.id)}/>
    </div>) : <Empty icon="calendar" title="No events scheduled" text="Create an event to keep your next review in view." action={<AddButton onClick={() => setEdit({})}>New event</AddButton>}/>}</div>
    {edit && <FormDialog title={edit.id ? 'Edit event' : 'New event'} onClose={() => setEdit(null)} onSubmit={f => save({id:edit.id || makeId(), title:f.get('title').trim(), date:f.get('date'), time:f.get('time'), location:f.get('location').trim(), host:f.get('host')})}>
      <Field label="Event name"><input name="title" required maxLength="120" defaultValue={edit.title || ''}/></Field>
      <div className="form-pair"><Field label="Date"><input type="date" name="date" required defaultValue={edit.date || ''}/></Field><Field label="Time"><input type="time" name="time" defaultValue={edit.time || ''}/></Field></div>
      <Field label="Location"><input name="location" maxLength="100" defaultValue={edit.location || ''} placeholder="Remote or venue"/></Field>
      <Field label="Host"><select name="host" defaultValue={edit.host || ''}><option value="">Unassigned</option>{[...new Set([...people.map(p => p.name), ...(edit.host ? [edit.host] : [])])].map(n => <option key={n}>{n}</option>)}</select></Field>
    </FormDialog>}
  </>
}
function People({ items, save, remove }) {
  const [edit, setEdit] = useState(null)
  return <>
    <PageHeading eyebrow="DIRECTORY" title="People" text="Maintain a local directory of your collaborators." action={<AddButton onClick={() => setEdit({})}>Add person</AddButton>}/>
    <div className="list-panel">{items.length ? items.map(p => <div className="list-row" key={p.id}>
      <div className="person-info"><span className="avatar">{p.name.slice(0,1).toUpperCase()}</span><div><h3>{p.name}</h3><p className="muted">{p.role}</p></div></div>
      <RowActions label={p.name} onEdit={() => setEdit(p)} onDelete={() => remove(p.id)}/>
    </div>) : <Empty icon="users" title="Your directory is empty" text="Add a person to assign them as an event host."/>}</div>
    {edit && <FormDialog title={edit.id ? 'Edit person' : 'Add person'} onClose={() => setEdit(null)} onSubmit={f => save({id:edit.id || makeId(), name:f.get('name').trim(), role:f.get('role').trim()})}>
      <Field label="Name"><input name="name" required maxLength="80" defaultValue={edit.name || ''}/></Field>
      <Field label="Role"><input name="role" required maxLength="80" defaultValue={edit.role || ''} placeholder="e.g. Frontend developer"/></Field>
    </FormDialog>}
  </>
}

function Weather({ city, setCity }) {
  const [forecast, setForecast] = useState(null)
  const [status, setStatus] = useState('loading')
  const [query, setQuery] = useState('')
  const [searchState, setSearchState] = useState('')
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setStatus('loading'); setForecast(null)
    const params = new URLSearchParams({latitude:city.latitude, longitude:city.longitude, current:'temperature_2m,weather_code,wind_speed_10m', daily:'weather_code,temperature_2m_max,temperature_2m_min', timezone:'auto', forecast_days:'5'})
    fetch('https://api.open-meteo.com/v1/forecast?' + params, {signal:controller.signal})
      .then(r => { if (!r.ok) throw Error('Forecast unavailable'); return r.json() })
      .then(j => { if (!j.current || !j.daily) throw Error('Invalid forecast'); setForecast(j); setStatus('ready') })
      .catch(e => { if (e.name !== 'AbortError') setStatus('error') })
    return () => controller.abort()
  }, [city.latitude, city.longitude, refresh])
  async function search(e) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    setSearchState('Searching…')
    try {
      const r = await fetch('https://geocoding-api.open-meteo.com/v1/search?' + new URLSearchParams({name:q, count:'1', language:'en', format:'json'}))
      if (!r.ok) throw Error()
      const j = await r.json(), hit = j.results?.[0]
      if (!hit) { setSearchState('No matching city found.'); return }
      setCity({name:hit.name, country:hit.country || '', latitude:hit.latitude, longitude:hit.longitude})
      setQuery(''); setSearchState(''); setRefresh(v => v + 1)
    } catch { setSearchState('City search is unavailable. Please try again.') }
  }
  return <>
    <PageHeading eyebrow="CONDITIONS" title="Weather" text="Live weather and a five-day outlook, powered by Open-Meteo."/>
    <form className="weather-search" onSubmit={search}><div className="search-box"><Icon name="search" size={18}/><input aria-label="City name" placeholder="Search for a city..." value={query} onChange={e => setQuery(e.target.value)} required/></div><button className="btn">Search</button></form>
    {searchState && <p role="status" className="muted">{searchState}</p>}
    <section className="weather-panel"><div className="eyebrow light"><Icon name="pin" size={16}/> {city.name}{city.country ? ', ' + city.country : ''}</div>
      {status === 'loading' && <p role="status">Loading forecast…</p>}
      {status === 'error' && <><p role="alert">Forecast unavailable. Check your connection and retry.</p><button className="hero-btn" onClick={() => setRefresh(v => v + 1)}><Icon name="refresh" size={17}/> Retry</button></>}
      {forecast && <><div className="temperature">{Math.round(forecast.current.temperature_2m)}°C</div><p>{weatherLabel(forecast.current.weather_code)} · Wind {Math.round(forecast.current.wind_speed_10m)} km/h</p></>}
    </section>
    {forecast && <><div className="section-heading"><h2>Five-day outlook</h2></div><div className="forecast-grid">{forecast.daily.time.map((day,i) => <div className="panel forecast-day" key={day}>
      <strong>{formatDate(day)}</strong><Icon name="cloud" size={25}/><span>{weatherLabel(forecast.daily.weather_code[i])}</span><b>{Math.round(forecast.daily.temperature_2m_max[i])}° / {Math.round(forecast.daily.temperature_2m_min[i])}°</b>
    </div>)}</div></>}
  </>
}

