import React from 'react'
import { Link } from 'react-router-dom'
import { Icon } from '../Icons'
import { modules, taskStats } from '../lib'
import OrbitInstrument from '../components/OrbitInstrument'

export default function Overview({ data }) {
  const stats = taskStats(data.tasks)
  const details = {
    lab: '4 instruments',
    weather: data.city.name,
    tasks: stats.open + ' open tasks',
    articles: data.articles.length + ' notes',
    events: data.events.length + ' events',
    people: data.people.length + ' people',
  }
  const next = data.tasks.filter(t => !t.done).slice(0, 3)
  return <div className="overview-workbench">
    <section className="workbench-hero">
      <div className="hero-intro">
        <div className="workbench-kicker"><span className="signal-dot"/> PERSONAL WORKSPACE <span className="kicker-line"/></div>
        <h1>React Frontend Lab<span>.</span></h1>
        <p>Your development workbench. Plan tasks, collect knowledge and keep your tools within reach.</p>
        <div className="workbench-actions">
          <Link className="workbench-primary" to="/tasks">Open task board <Icon name="arrow" size={19}/></Link>
          <a className="workbench-secondary" href="#tool-index">Explore tools <Icon name="arrow" size={17}/></a>
        </div>
      </div>
      <OrbitInstrument/>
    </section>
    <section className="workbench-section" aria-labelledby="pulse-title">
      <div className="workbench-section-head"><div><div className="section-index">01 / WORKSPACE PULSE</div><h2 id="pulse-title">At a glance</h2></div>
        <span className="live-label"><span className="signal-dot"/> Local workspace</span></div>
      <div className="pulse-grid">
        <article className="pulse-card pulse-progress">
          <div className="pulse-top"><span>Task progress</span><Icon name="check" size={20}/></div>
          <div className="pulse-number">{stats.percent}<small>%</small></div>
          <div className="pulse-bar" role="progressbar" aria-label="Task completion" aria-valuenow={stats.percent} aria-valuemin={0} aria-valuemax={100}><span style={{width: stats.percent + '%'}}/></div>
          <p>{stats.done} of {stats.total} tasks complete</p>
        </article>
        <article className="pulse-card pulse-next">
          <div className="pulse-top"><span>Next up</span><Link to="/tasks" aria-label="View task board"><Icon name="arrow" size={19}/></Link></div>
          {next.length ? <ul>{next.map(t => <li key={t.id}><span className="task-dot"/><span>{t.title}</span><small>{t.priority}</small></li>)}</ul>
            : <p>All tasks are complete. Add a new one on the task board.</p>}
        </article>
        <article className="pulse-card pulse-notes">
          <div className="pulse-top"><span>Recent knowledge</span><Link to="/articles" aria-label="View articles"><Icon name="arrow" size={19}/></Link></div>
          {data.articles.length ? <div className="note-links">{data.articles.slice(-2).reverse().map(a =>
            <Link key={a.id} to={'/articles/' + encodeURIComponent(a.id)}><strong>{a.title}</strong><small>{a.category}</small></Link>)}</div>
            : <p>No articles yet.</p>}
        </article>
      </div>
    </section>
    <section className="workbench-section" id="tool-index" aria-labelledby="tools-title">
      <div className="workbench-section-head"><div><div className="section-index">02 / TOOL INDEX</div><h2 id="tools-title">Lab stations</h2></div>
        <span className="live-label">{modules.length} tools</span></div>
      <div className="station-grid">{modules.map((m, i) => <Link key={m.id} to={'/' + m.id} className={'station-card station-' + m.id}>
        <div className="station-top"><span className="station-icon"><Icon name={m.icon} size={23}/></span><span className="station-index">0{i + 1}</span></div>
        <h3>{m.label}</h3><p>{m.description}</p>
        <div className="station-bottom"><span>{details[m.id]}</span><Icon name="arrow" size={18}/></div>
      </Link>)}</div>
    </section>
  </div>
}
