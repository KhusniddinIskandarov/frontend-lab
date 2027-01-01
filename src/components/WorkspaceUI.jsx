import React, { createContext, useContext, useEffect, useId, useRef, useState } from 'react'
import { Icon } from '../Icons'

const Errors = createContext({})
export function PageHeading({ eyebrow, title, text, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{text}</p></div>{action}</div>
}

export function Empty({ icon, title, text, action }) {
  return <div className="empty"><div className="empty-icon"><Icon name={icon} size={25}/></div><h3>{title}</h3><p>{text}</p>{action}</div>
}

export function Dialog({ title, onClose, children }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const previous = document.activeElement
    const el = ref.current
    el.showModal()
    return () => {
      if (el.open) el.close()
      if (previous?.isConnected) previous.focus()
    }
  }, [])
  return <dialog ref={ref} className="dialog" aria-labelledby={titleId}
    onCancel={e => { e.preventDefault(); onClose() }}
    onClick={e => { if (e.target === e.currentTarget) onClose() }}>
    <div className="dialog-header"><h2 id={titleId}>{title}</h2>
      <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><Icon name="close"/></button>
    </div>{children}
  </dialog>
}

export function Field({ label, children }) {
  const id = useId()
  const errors = useContext(Errors)
  const error = errors[children.props.name]
  return <div className="field">
    <label htmlFor={id}>{label}</label>
    {React.cloneElement(children, { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? id + '-error' : undefined })}
    {error && <small id={id + '-error'} className="field-error" role="alert">{error}</small>}
  </div>
}

export function FormDialog({ title, onClose, onSubmit, children }) {
  const [errors, setErrors] = useState({})
  function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const next = {}
    for (const field of form.elements) {
      if (!field.name || !field.willValidate) continue
      if (field.required && !String(field.value).trim()) next[field.name] = 'This field is required.'
      else if (!field.validity.valid) next[field.name] = field.validationMessage || 'Enter a valid value.'
    }
    if (Object.keys(next).length) {
      setErrors(next)
      form.elements.namedItem(Object.keys(next)[0])?.focus()
      return
    }
    onSubmit(new FormData(form))
    onClose()
  }
  return <Dialog title={title} onClose={onClose}><form noValidate onSubmit={submit} onChange={e => {
    const name = e.target.name
    if (name) setErrors(old => { if (!old[name]) return old; const next = { ...old }; delete next[name]; return next })
  }}>
    <Errors.Provider value={errors}><div className="form-fields">{children}</div></Errors.Provider>
    <div className="dialog-actions"><button className="btn-secondary" type="button" onClick={onClose}>Cancel</button><button className="btn" type="submit">Save</button></div>
  </form></Dialog>
}

export function ConfirmAction({ title, description, confirmLabel = 'Confirm', onCancel, onConfirm, danger = false }) {
  return <Dialog title={title} onClose={onCancel}>
    <p className="dialog-description">{description}</p>
    <div className="dialog-actions">
      <button className="btn-secondary" type="button" autoFocus onClick={onCancel}>Cancel</button>
      <button className={danger ? 'btn btn-danger' : 'btn'} type="button" onClick={onConfirm}>{confirmLabel}</button>
    </div>
  </Dialog>
}

export function RowActions({ onEdit, onDelete, label }) {
  const [confirm, setConfirm] = useState(false)
  return <div className="row-actions">
    <button className="icon-button" aria-label={'Edit ' + label} onClick={onEdit}><Icon name="edit" size={17}/></button>
    <button className="icon-button danger" aria-label={'Delete ' + label} onClick={() => setConfirm(true)}><Icon name="trash" size={17}/></button>
    {confirm && <ConfirmAction title="Delete item?" description={'Delete “' + label + '”? This cannot be undone.'}
      confirmLabel="Delete" danger onCancel={() => setConfirm(false)} onConfirm={() => { setConfirm(false); onDelete() }}/>}
  </div>
}

export function AddButton({ onClick, children }) { return <button className="btn" onClick={onClick}><Icon name="plus" size={18}/>{children}</button> }
