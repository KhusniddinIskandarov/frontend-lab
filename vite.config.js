import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createStore, apiHandler } from './server/store.js'
import { weatherHandler } from './server/weather.js'

function localDatabase() {
  function install(server) {
    const store = createStore()
    server.middlewares.use(apiHandler(store))
    server.middlewares.use(weatherHandler())
    server.httpServer?.once('close', () => store.close())
  }
  return { name: 'local-sqlite', configureServer: install, configurePreviewServer: install }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localDatabase()],
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
})
