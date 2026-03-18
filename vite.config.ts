import { readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const DATA_DIR = join(process.cwd(), 'data')
const CONFIG_PATH = join(DATA_DIR, 'master-config.json')

function configApi(): Plugin {
  return {
    name: 'config-api',
    configureServer(server) {
      server.middlewares.use('/api/config', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')

        if (req.method === 'GET') {
          try {
            const raw = await readFile(CONFIG_PATH, 'utf-8').catch(() => null)
            res.end(raw ?? JSON.stringify({ frame: null, layouts: null, tokens: null }))
          } catch {
            res.end(JSON.stringify({ frame: null, layouts: null, tokens: null }))
          }
          return
        }

        if (req.method === 'PUT') {
          try {
            const chunks: Buffer[] = []
            for await (const chunk of req) {
              chunks.push(chunk as Buffer)
            }
            const body = Buffer.concat(chunks).toString()
            await writeFile(CONFIG_PATH, JSON.stringify(JSON.parse(body), null, 2) + '\n')
            res.end(JSON.stringify({ ok: true }))
          } catch (error) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: String(error), ok: false }))
          }
          return
        }

        res.statusCode = 405
        res.end(JSON.stringify({ error: 'Method not allowed' }))
      })
    },
  }
}

const DECK_PATH = join(DATA_DIR, 'deck.json')

function deckApi(): Plugin {
  return {
    name: 'deck-api',
    configureServer(server) {
      server.middlewares.use('/api/deck', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')

        if (req.method === 'GET') {
          try {
            const raw = await readFile(DECK_PATH, 'utf-8').catch(() => null)
            res.end(raw ?? JSON.stringify({ slides: [] }))
          } catch {
            res.end(JSON.stringify({ slides: [] }))
          }
          return
        }

        if (req.method === 'PUT') {
          try {
            const chunks: Buffer[] = []
            for await (const chunk of req) {
              chunks.push(chunk as Buffer)
            }
            const body = Buffer.concat(chunks).toString()
            await writeFile(DECK_PATH, JSON.stringify(JSON.parse(body), null, 2) + '\n')
            res.end(JSON.stringify({ ok: true }))
          } catch (error) {
            res.statusCode = 500
            res.end(JSON.stringify({ error: String(error), ok: false }))
          }
          return
        }

        res.statusCode = 405
        res.end(JSON.stringify({ error: 'Method not allowed' }))
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), configApi(), deckApi()],
  resolve: {
    alias: {
      '@': join(process.cwd(), 'src'),
    },
  },
})
