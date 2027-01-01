import React, { useEffect, useRef, useState } from 'react'
import { NavLink, Link, Routes, Route, useLocation } from 'react-router-dom'
import { Icon, LabMark } from './Icons'
import { modules, makeId, upsert, removeItem, savePerson, removePerson, formatDate, weatherLabel, taskStats } from './lib'
import { useWorkspace } from './useWorkspace'
import { ConfirmAction, Empty } from './components/WorkspaceUI'
import { SoundControl, useSound } from './components/SoundControl'
import Overview from './pages/Overview'
import Tasks from './pages/Tasks'
import Articles from './pages/Articles'
import ArticleDetail from './pages/ArticleDetail'
import Events from './pages/Events'
import People from './pages/People'
import Weather from './pages/Weather'

export default function App() {
  const { data, status, update: setData, load, retry, backup } = useWorkspace()
  const [menu, setMenu] = useState(false)
  const [confirmReload, setConfirmReload] = useState(false)
  const main = useRef(null), menuButton = useRef(null), lastPath = useRef(null)
  const sound = useSound()
  const introSeen = useRef(false)
  const location = useLocation()
  useEffect(() => {
    if (lastPath.current !== null && lastPath.current !== location.pathname) main.current?.focus()
    lastPath.current = location.pathname
  }, [location.pathname])
  useEffect(() => {
    if (!menu) return
    const escape = e => { if (e.key === 'Escape') { setMenu(false); menuButton.current?.focus() } }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [menu])
  const change = (key, fn) => setData(prev => ({ ...prev, [key]: fn(prev[key]) }))
  const save = (key, item) => change(key, list => upsert(list, item))
  const remove = (key, id) => change(key, list => removeItem(list, id))
  const setCity = city => setData(prev => ({ ...prev, city }))
  const nav = <>
    <NavLink to="/" end className={({isActive}) => 'nav-link ' + (isActive ? 'active' : '')} onClick={() => setMenu(false)}><Icon name="grid"/> Overview</NavLink>
    {modules.map(m => <NavLink key={m.id} to={'/' + m.id} className={({isActive}) => 'nav-link ' + (isActive ? 'active' : '')} onClick={() => setMenu(false)}><Icon name={m.icon}/> {m.label}</NavLink>)}
  </>
  return <div className="app-shell">
    <a className="skip-link" href="#workspace-main">Skip to content</a>
    <aside className={'sidebar ' + (menu ? 'menu-open' : '')}>
      <Link className="brand" to="/" onClick={() => setMenu(false)}><LabMark/><span><strong>React Frontend Lab</strong><small>WORKSPACE</small></span></Link>
      <div className="nav-caption">WORKSPACE</div>
      <nav id="workspace-navigation" aria-label="Workspace navigation">{nav}</nav>
      <div className="side-footer"><span className="status-dot"/> Local workspace <small>SQLite database</small></div>
    </aside>
    {menu && <button aria-label="Close navigation" className="menu-backdrop" onClick={() => setMenu(false)}/>}
    <div className="main-area">
      <header className="topbar">
        <button ref={menuButton} className="icon-button mobile-menu" aria-label="Toggle navigation" aria-expanded={menu} aria-controls="workspace-navigation" onClick={() => setMenu(!menu)}><Icon name="menu"/></button>
        <span className="top-label"><Icon name="layers" size={18}/> Workspace</span>
        <SoundControl sound={sound}/>
        <span className="local-pill" role="status"><span className="status-dot"/> {status === 'ready' ? 'Database connected' : status === 'saving' ? 'Saving…' : 'Database: ' + status}</span>
      </header>
      <main id="workspace-main" ref={main} tabIndex={-1} className="content">
        {status === 'loading' && <p role="status" className="notice">Connecting to the local database…</p>}
        {['offline', 'migration-error', 'save-error', 'conflict'].includes(status) && <div role="alert" className="notice">
          <p>{status === 'conflict' ? 'Another tab changed the database. Your changes have not been saved.' :
            status === 'migration-error' ? 'Existing browser data could not be read. It has not been overwritten.' :
            status === 'save-error' ? 'Saving failed. Your changes are still in this tab.' : 'Local database unavailable. Start the app with npm run dev and retry.'}</p>
          {status === 'save-error' && <button className="btn" onClick={retry}>Retry save</button>}
          {['save-error','conflict'].includes(status) && <button className="btn-secondary" onClick={backup}>Download changes</button>}
          <button className="btn-secondary" onClick={() => {
            if (['save-error','conflict'].includes(status)) setConfirmReload(true); else void load()
          }}>{['save-error','conflict'].includes(status) ? 'Reload database' : 'Reconnect'}</button>
        </div>}
        {confirmReload && <ConfirmAction title="Reload database?" description="Unsaved changes in this tab will be discarded. Download a backup first if needed."
          confirmLabel="Reload database" danger onCancel={() => setConfirmReload(false)} onConfirm={() => { setConfirmReload(false); void load() }}/>}
        <div inert={status !== 'ready' ? true : undefined}>
        <div className="page-enter" key={location.pathname}><Routes>
          <Route path="/" element={<Overview data={data} onReplay={sound.play} playIntro={!introSeen.current} onIntro={() => { introSeen.current = true }}/>}/>
          <Route path="/weather" element={<Weather city={data.city} setCity={setCity}/>}/>
          <Route path="/tasks" element={<Tasks items={data.tasks} save={item => save('tasks', item)} remove={id => remove('tasks', id)}/>}/>
          <Route path="/articles" element={<Articles items={data.articles} save={item => save('articles', item)} remove={id => remove('articles', id)}/>}/>
          <Route path="/articles/:id" element={<ArticleDetail items={data.articles}/>}/>
          <Route path="/events" element={<Events items={data.events} people={data.people} save={item => save('events', item)} remove={id => remove('events', id)}/>}/>
          <Route path="/people" element={<People items={data.people} save={item => setData(prev => savePerson(prev, item))} remove={id => setData(prev => removePerson(prev, id))}/>}/>
          <Route path="*" element={<Empty icon="grid" title="Page not found" text="This workspace page does not exist." action={<Link className="btn" to="/">Back to overview</Link>}/>}/>
        </Routes></div></div>
      </main>
    </div>
  </div>
}
