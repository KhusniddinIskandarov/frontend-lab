import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { initialData } from './lib.js'

test('workbench renders live workspace summaries and searches local records', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } })
  try {
    const { default: Overview } = await server.ssrLoadModule('/src/pages/Overview.jsx')
    const { launcherEntries } = await server.ssrLoadModule('/src/components/WorkspaceLauncher.jsx')
    const html = renderToStaticMarkup(React.createElement(MemoryRouter, null, React.createElement(Overview, { data: initialData })))
    assert.match(html, /React Frontend Lab/)
    assert.match(html, /Task progress/)
    assert.match(html, /Lab stations/)
    assert.doesNotMatch(html, /lab-cloth|Replay reveal/)
    assert.equal(launcherEntries(initialData, 'React state')[0].path, '/articles/a1')
    assert.equal(launcherEntries(initialData, 'navigation')[0].path, '/tasks')
    assert.equal(launcherEntries(initialData, 'contrast')[0].path, '/lab')
    assert.equal(launcherEntries(initialData, 'no-such-record').length, 0)
    assert.equal(launcherEntries(initialData, '').length, 7)
  } finally { await server.close() }
})
