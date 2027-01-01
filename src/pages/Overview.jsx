import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../Icons'
import { modules, makeId, formatDate, weatherLabel, taskStats } from '../lib'
import { PageHeading, Empty, Field, FormDialog, RowActions, AddButton } from '../components/WorkspaceUI'
import LabReveal from '../LabReveal'

export default function Overview({ data, playIntro, onIntro, onReplay }) {
  const stats = taskStats(data.tasks)
  return <>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow light"><span className="tiny-square"/> PERSONAL WORKSPACE</div>
        <h1>React Frontend Lab<span>.</span></h1>
        <p>One workspace for everyday development. Explore tools, organize work and keep your knowledge in one place.</p>
        <div className="hero-actions"><Link to="/tasks" className="hero-btn">Open task board <Icon name="arrow" size={18}/></Link>
        <span className="hero-meta"><span className="status-dot"/> Local SQLite · {modules.length} tools</span></div>
      </div><LabReveal playIntro={playIntro} onIntro={onIntro} onReplay={onReplay}/>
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
