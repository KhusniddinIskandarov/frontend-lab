import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

test('workspace routes render their main views', async () => {
  const server = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] },
    esbuild: { jsx: 'automatic' },
  })
  const original = globalThis.window
  globalThis.window = { localStorage: { getItem: () => null } }
  try {
    const { default: App } = await server.ssrLoadModule('/src/App.jsx')
    for (const [path, heading] of [
      ['/', 'React Frontend Lab'], ['/tasks', 'Task board'],
      ['/weather', 'Weather'], ['/articles', 'Articles'],
      ['/articles/a1', 'A practical guide to React state'],
      ['/events', 'Events'], ['/people', 'People'], ['/lab', 'Developer instruments'], ['/missing', 'Page not found'],
    ]) {
      const html = renderToStaticMarkup(React.createElement(MemoryRouter, { initialEntries: [path] }, React.createElement(App)))
      assert.ok(html.includes(heading), path + ' should render ' + heading)
    }
  } finally {
    if (original === undefined) delete globalThis.window
    else globalThis.window = original
    await server.close()
  }
})
