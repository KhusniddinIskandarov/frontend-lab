import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

test('prism is visible immediately without a curtain or replay control', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } })
  try {
    const { default: LabReveal } = await server.ssrLoadModule('/src/LabReveal.jsx')
    const html = renderToStaticMarkup(React.createElement(LabReveal))
    assert.match(html, /prism-scene/)
    assert.doesNotMatch(html, /lab-cloth|Replay reveal/)
    const css = await readFile(new URL('./reveal.css', import.meta.url), 'utf8')
    assert.match(css, /prefers-reduced-motion/)
    assert.doesNotMatch(css, /cloth-sweep|fabric-fold/)
  } finally { await server.close() }
})