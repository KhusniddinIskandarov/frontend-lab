import React, { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Icon } from '../Icons'
import { modules, makeId, formatDate, weatherLabel, taskStats } from '../lib'
import { PageHeading, Empty, Field, FormDialog, RowActions, AddButton } from '../components/WorkspaceUI'

export default function ArticleDetail({ items }) {
  const { id } = useParams()
  const article = items.find(a => a.id === id)
  return article ? <article className="panel reading"><Link to="/articles" className="text-link">← All articles</Link><div className="tag">{article.category}</div><h1>{article.title}</h1><div className="article-body">{article.body}</div></article> :
    <Empty icon="book" title="Article not found" text="This note may have been removed." action={<Link className="btn" to="/articles">All articles</Link>}/>
}
