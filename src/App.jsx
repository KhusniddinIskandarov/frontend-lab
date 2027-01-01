import React, { useEffect, useRef, useState } from 'react'
import { NavLink, Link, Routes, Route, useLocation } from 'react-router-dom'
import { Icon } from './Icons'
import { modules, upsert, removeItem, savePerson, removePerson } from './lib'
import { useWorkspace } from './useWorkspace'
import { ConfirmAction, Empty } from './components/WorkspaceUI'
import { SoundControl, useSound } from './components/SoundControl'
import WorkbenchMark from './components/WorkbenchMark'
import WorkspaceLauncher from './components/WorkspaceLauncher'
import Overview from './pages/Overview'
import Tasks from './pages/Tasks'
import Articles from './pages/Articles'
import ArticleDetail from './pages/ArticleDetail'
import Events from './pages/Events'
import People from './pages/People'
import Weather from './pages/Weather'
import LabBench from './pages/LabBench'

export default function App() {
  const { data, status, update: setData, load, retry, backup } = useWorkspace()
  const [menu, setMenu] = useState(false)
  const [launcher, setLauncher] = useState(false)
  const [confirmReload, setConfirmReload] = useState(false)
  const main = useRef(null), menuButton = useRef(null), lastPath = useRef(null)
  const sound = useSound()
  const location = useLocation()
  useEffect(() => {
    if (lastPath.current !== null && lastPath.current !== location.pathname) main.current?.focus()
    lastPath.current = location.pathname
  }, [location.pathname])
  useEffect(() => {
    const keys = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && status === 'ready') {
        e.preventDefault(); setMenu(false); setLauncher(v => !v)
      }
      if (e.key === 'Escape' && menu) { setMenu(false); menuButton.current?.focus() }
    }
    window.addEventListener('keydown', keys)
    return () => window.removeEventListener('keydown', keys)
  }, [menu, status])
  const change = (key, fn) => setData(prev => ({ ...prev, [key]: fn(prev[key]) }))
  const save = (key, item) => change(key, list => upsert(list, item))
  const remove = (key, id) => change(key, list => removeItem(list, id))
  const setCity = city => setData(prev => ({ ...prev, city }))
  const nav = <>
    <NavLink to="/" end className={({isActive}) => 'nav-link ' + (isActive ? 'active' : '')} onClick={() => setMenu(false)}><Icon name="grid" size={17}/> Overview</NavLink>
    {modules.map(m => <NavLink key={m.id} to={'/' + m.id} className={({isActive}) => 'nav-link ' + (isActive ? 'active' : '')} onClick={() => setMenu(false)}><Icon name={m.icon} size={17}/> {m.label}</NavLink>)}
  </>
  return <div className="app-shell">
    <a className="skip-link" href="#workspace-main">Skip to content</a>
    <header className="workbench-header">
      <div className="workbench-top">
        <Link className="workbench-brand" to="/" onClick={() => setMenu(false)}><WorkbenchMark/><span><strong>Frontend Lab</strong><small>WORKBENCH</small></span></Link>
        <nav className="desktop-nav" aria-label="Workspace navigation">{nav}</nav>
        <div className="header-actions">
          <button className="launcher-trigger" type="button" disabled={status !== 'ready'} onClick={() => { setMenu(false); setLauncher(true) }} aria-label="Search workspace">
            <Icon name="search" size={18}/><span>Search</span><kbd>Ctrl K</kbd></button>
          <SoundControl sound={sound}/>
          <button ref={menuButton} className="icon-button mobile-menu" aria-label="Toggle navigation" aria-expanded={menu} aria-controls="mobile-navigation" onClick={() => setMenu(!menu)}><Icon name="menu"/></button>
        </div>
      </div>
      <nav id="mobile-navigation" className="mobile-nav" aria-label="Mobile workspace navigation" hidden={!menu}>{nav}</nav>
    </header>
    <div className="main-area">
      <div className="workspace-strip"><span><span className="signal-dot"/> LOCAL WORKSPACE</span>
        <span role="status">{status === 'ready' ? 'SQLite connected' : status === 'saving' ? 'Saving…' : 'Database: ' + status}</span></div>
      <main id="workspace-main" ref={main} tabIndex={-1} className="content">
        {status === 'loading' && <p role="status" className="notice">Connecting to the local database.</p>}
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
        {launcher && <WorkspaceLauncher data={data} onClose={() => setLauncher(false)}/>}
        <div inert={status !== 'ready' ? true : undefined}>
          <div className="page-enter" key={location.pathname}><Routes>
            <Route path="/" element={<Overview data={data}/>}/>
            <Route path="/weather" element={<Weather city={data.city} setCity={setCity}/>}/>
            <Route path="/tasks" element={<Tasks items={data.tasks} save={item => save('tasks', item)} remove={id => remove('tasks', id)}/>}/>
            <Route path="/articles" element={<Articles items={data.articles} save={item => save('articles', item)} remove={id => remove('articles', id)}/>}/>
            <Route path="/articles/:id" element={<ArticleDetail items={data.articles}/>}/>
            <Route path="/events" element={<Events items={data.events} people={data.people} save={item => save('events', item)} remove={id => remove('events', id)}/>}/>
            <Route path="/people" element={<People items={data.people} save={item => setData(prev => savePerson(prev, item))} remove={id => setData(prev => removePerson(prev, id))}/>}/>
            <Route path="/lab" element={<LabBench tasks={data.tasks}/>}/>
            <Route path="*" element={<Empty icon="grid" title="Page not found" text="This workspace page does not exist." action={<Link className="btn" to="/">Back to overview</Link>}/>}/>
          </Routes></div>
        </div>
      </main>
    </div>
  </div>
}
