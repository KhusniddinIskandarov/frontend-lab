import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../Icons'
import { makeId, filterArticles } from '../lib'
import { PageHeading, Empty, Field, FormDialog, RowActions, AddButton } from '../components/WorkspaceUI'

export default function Articles({ items, save, remove }) {
  const [edit, setEdit] = useState(null)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const categories = [...new Set(items.map(a => a.category))].sort()
  const shown = filterArticles(items, query, category)
  return <>
    <PageHeading eyebrow="KNOWLEDGE" title="Articles" text="A searchable collection of practical notes." action={<AddButton onClick={() => setEdit({})}>New article</AddButton>}/>
    <div className="article-filters">
      <div className="search-box"><Icon name="search" size={18}/><input aria-label="Search articles" placeholder="Search title, category or text..." value={query} onChange={e => setQuery(e.target.value)}/></div>
      <label className="filter-select">Category <select value={category} onChange={e => setCategory(e.target.value)}><option value="">All categories</option>{categories.map(c => <option key={c} value={c}>{c}</option>)}</select></label>
    </div>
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
