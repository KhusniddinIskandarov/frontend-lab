import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createServer } from 'vite'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

test('reveal renders its original scene and optional cloth with a replay control', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom',
    optimizeDeps: { noDiscovery: true, include: [] }, esbuild: { jsx: 'automatic' } })
  try {
    const { default: LabReveal } = await server.ssrLoadModule('/src/LabReveal.jsx')
    const render = playIntro => renderToStaticMarkup(React.createElement(LabReveal, { playIntro, onIntro: () => {} }))
    const initial = render(true)
    assert.match(initial, /prism-scene/)
    assert.match(initial, /lab-cloth/)
    assert.match(initial, /Replay reveal/)
    assert.doesNotMatch(render(false), /lab-cloth/)
    const css = await readFile(new URL('./reveal.css', import.meta.url), 'utf8')
    assert.match(css, /prefers-reduced-motion/)
    assert.match(css, /@keyframes cloth-sweep/)
  } finally { await server.close() }
})
