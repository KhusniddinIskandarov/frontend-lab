import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../Icons'
import { modules, makeId, formatDate, weatherLabel, taskStats } from '../lib'
import { PageHeading, Empty, Field, FormDialog, RowActions, AddButton } from '../components/WorkspaceUI'

export default function Tasks({ items, save, remove }) {
  const [edit, setEdit] = useState(null)
  const [filter, setFilter] = useState('All')
  const stats = taskStats(items)
  const shown = items.filter(t => filter === 'All' || (filter === 'Done' ? t.done : !t.done))
  return <>
    <PageHeading eyebrow="PLANNING" title="Task board" text="Manage the work that moves your projects forward." action={<AddButton onClick={() => setEdit({})}>New task</AddButton>}/>
    <div className="metric-row"><span><b>{stats.total}</b> total</span><span><b>{stats.open}</b> open</span><span><b>{stats.done}</b> completed</span></div>
    <div className="tabs" role="group" aria-label="Filter tasks">{['All','Open','Done'].map(f => <button aria-pressed={filter === f} className={filter === f ? 'selected' : ''} onClick={() => setFilter(f)} key={f}>{f}</button>)}</div>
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
