import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../Icons'
import { modules, makeId, formatDate, weatherLabel, taskStats } from '../lib'
import { PageHeading, Empty, Field, FormDialog, RowActions, AddButton } from '../components/WorkspaceUI'

export default function People({ items, save, remove }) {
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
