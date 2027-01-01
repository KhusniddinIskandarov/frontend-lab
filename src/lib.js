export const modules = [
  { id: 'weather', label: 'Weather', icon: 'sun', color: 'amber', description: 'Check the forecast for any city.' },
  { id: 'tasks', label: 'Tasks', icon: 'check', color: 'violet', description: 'Plan and track your daily work.' },
  { id: 'articles', label: 'Articles', icon: 'book', color: 'blue', description: 'Read and write knowledge notes.' },
  { id: 'events', label: 'Events', icon: 'calendar', color: 'rose', description: 'Organize reviews and workshops.' },
  { id: 'lab', label: 'Lab Bench', icon: 'layers', color: 'green', description: 'Contrast, fluid type, motion and focus tools.' },
  { id: 'people', label: 'People', icon: 'users', color: 'teal', description: 'Manage your local team directory.' },
]

export const initialData = {
  tasks: [
    { id: 't1', title: 'Review the navigation', priority: 'Medium', done: false },
    { id: 't2', title: 'Write the project notes', priority: 'Low', done: false },
    { id: 't3', title: 'Set up the workspace', priority: 'High', done: true },
  ],
  articles: [
    { id: 'a1', title: 'A practical guide to React state', category: 'React', body: 'Keep state close to the components that use it. When two components need to share a value, move that state to their closest common parent.\n\nUse derived values for calculations instead of storing the same information twice.' },
    { id: 'a2', title: 'Designing useful loading states', category: 'UX', body: 'A good loading state tells people what is happening. Keep the layout stable, provide a clear retry action when a request fails, and avoid hiding existing content unnecessarily.' },
  ],
  events: [],
  people: [],
  city: { name: 'Tashkent', country: 'Uzbekistan', latitude: 41.2995, longitude: 69.2401 },
}

export function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export function upsert(items, item) {
  return items.some(x => x.id === item.id)
    ? items.map(x => x.id === item.id ? item : x)
    : [...items, item]
}

export function removeItem(items, id) {
  return items.filter(x => x.id !== id)
}

// Older events stored a host name. Prefer stable IDs for new assignments.
function belongsTo(event, person, people) {
  if (event.hostId) return event.hostId === person.id
  return event.host === person.name && people.filter(p => p.name === person.name).length === 1
}

export function savePerson(data, person) {
  const previous = data.people.find(p => p.id === person.id)
  return {
    ...data, people: upsert(data.people, person),
    events: previous ? data.events.map(e => belongsTo(e, previous, data.people)
      ? { ...e, hostId: person.id, host: person.name } : e) : data.events,
  }
}

export function removePerson(data, id) {
  const person = data.people.find(p => p.id === id)
  return {
    ...data, people: removeItem(data.people, id),
    events: person ? data.events.map(e => belongsTo(e, person, data.people)
      ? { ...e, hostId: '', host: '' } : e) : data.events,
  }
}

export function readStore(storage) {
  try {
    const raw = storage.getItem('frontend-lab:v1')
    const saved = raw ? JSON.parse(raw) : null
    if (!saved || typeof saved !== 'object') return structuredClone(initialData)
    const result = structuredClone(initialData)
    for (const key of ['tasks', 'articles', 'events', 'people']) {
      if (Array.isArray(saved[key])) result[key] = saved[key].filter(item => item && typeof item.id === 'string')
    }
    if (saved.city?.name && Number.isFinite(saved.city.latitude) && Number.isFinite(saved.city.longitude)) result.city = saved.city
    return result
  } catch {
    return structuredClone(initialData)
  }
}

// Never replace an unreadable or newer storage payload with sample data.
export function loadWorkspace(storage) {
  try {
    const raw = storage.getItem('frontend-lab:v1')
    if (raw === null) return { data: structuredClone(initialData), writable: true }
    const saved = JSON.parse(raw)
    const fields = {
      tasks: ['id', 'title', 'priority'],
      articles: ['id', 'title', 'category', 'body'],
      events: ['id', 'title', 'date'],
      people: ['id', 'name', 'role'],
    }
    const allowed = new Set([...Object.keys(fields), 'city'])
    const valid = saved && typeof saved === 'object' && !Array.isArray(saved)
      && Object.keys(saved).every(key => allowed.has(key))
      && Object.entries(fields).every(([key, required]) => !(key in saved) || (
        Array.isArray(saved[key]) && saved[key].every(item =>
          item && required.every(field => typeof item[field] === 'string')
          && (key !== 'tasks' || typeof item.done === 'boolean')
        )
      ))
      && (!('city' in saved) || (saved.city && typeof saved.city.name === 'string'
        && Number.isFinite(saved.city.latitude) && Number.isFinite(saved.city.longitude)))
    return { data: valid ? readStore({ getItem: () => raw }) : structuredClone(initialData), writable: Boolean(valid) }
  } catch {
    return { data: structuredClone(initialData), writable: false }
  }
}

export function formatDate(value) {
  if (!value) return 'No date'
  const date = new Date(value.length === 10 ? value + 'T12:00:00' : value)
  return Number.isNaN(date.getTime()) ? 'Invalid date' : new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date)
}

export function weatherLabel(code) {
  if (code === 0) return 'Clear sky'
  if (code <= 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if ([45, 48].includes(code)) return 'Foggy'
  if (code >= 95) return 'Thunderstorm'
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Snow'
  if (code >= 51 && code <= 82) return 'Rain'
  return 'Variable conditions'
}

export function taskStats(tasks) {
  const done = tasks.filter(t => t.done).length
  return { total: tasks.length, done, open: tasks.length - done, percent: tasks.length ? Math.round(done / tasks.length * 100) : 0 }
}

export function filterArticles(items, query = '', category = '') {
  const needle = query.trim().toLocaleLowerCase()
  return items.filter(article => (!category || article.category === category) &&
    [article.title, article.category, article.body].join(' ').toLocaleLowerCase().includes(needle))
}
