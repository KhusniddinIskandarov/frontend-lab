import React, { useState } from 'react'
import { makeId, formatDate } from '../lib'
import { PageHeading, Empty, Field, FormDialog, RowActions, AddButton } from '../components/WorkspaceUI'

export default function Events({ items, people, save, remove }) {
  const [edit, setEdit] = useState(null)
  const sorted = [...items].sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
  const personFor = event => event.hostId ? people.find(p => p.id === event.hostId) : people.find(p => p.name === event.host)
  return <>
    <PageHeading eyebrow="COORDINATION" title="Events" text="Schedule reviews, sessions and workshops." action={<AddButton onClick={() => setEdit({})}>New event</AddButton>}/>
    <div className="list-panel">{sorted.length ? sorted.map(e => <div className="list-row" key={e.id}>
      <div><h3>{e.title}</h3><p className="muted">{formatDate(e.date)} · {e.time || 'No time'} · {e.location || 'No location'}{personFor(e) ? ' · ' + personFor(e).name : ''}</p></div>
      <RowActions label={e.title} onEdit={() => setEdit(e)} onDelete={() => remove(e.id)}/>
    </div>) : <Empty icon="calendar" title="No events scheduled" text="Create an event to keep your next review in view."/>}</div>
    {edit && <FormDialog title={edit.id ? 'Edit event' : 'New event'} onClose={() => setEdit(null)} onSubmit={f => {
      const host = people.find(p => p.id === f.get('hostId'))
      save({ id: edit.id || makeId(), title: f.get('title').trim(), date: f.get('date'), time: f.get('time'),
        location: f.get('location').trim(), hostId: host?.id || '', host: host?.name || '' })
    }}>
      <Field label="Event name"><input name="title" required maxLength="120" defaultValue={edit.title || ''}/></Field>
      <div className="form-pair"><Field label="Date"><input type="date" name="date" required defaultValue={edit.date || ''}/></Field><Field label="Time"><input type="time" name="time" defaultValue={edit.time || ''}/></Field></div>
      <Field label="Location"><input name="location" maxLength="100" defaultValue={edit.location || ''} placeholder="Remote or venue"/></Field>
      <Field label="Host"><select name="hostId" defaultValue={edit.hostId || personFor(edit)?.id || ''}>
        <option value="">Unassigned</option>{people.map(p => <option key={p.id} value={p.id}>{p.name} · {p.role}</option>)}
      </select></Field>
    </FormDialog>}
  </>
}
