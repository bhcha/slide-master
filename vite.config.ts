import { readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

import { deckConfigSchema, masterConfigSchema } from './src/features/design-token/model/schema'
import { createDefaultDeckConfig } from './src/features/slide-deck/model/default-deck'
import { createDefaultMasterConfig } from './src/features/slide-master/model/default-config'

const DATA_DIR = join(process.cwd(), 'data')
const CONFIG_PATH = join(DATA_DIR, 'master-config.json')
const defaultMasterConfig = () => createDefaultMasterConfig()
const defaultDeckConfig = () => createDefaultDeckConfig()

async function readValidatedJson<T>(
  filePath: string,
  schema: { safeParse: (data: unknown) => { data?: T; success: boolean } },
  fallback: T
): Promise<T> {
  try {
    const raw = await readFile(filePath, 'utf-8').catch(() => null)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    const result = schema.safeParse(parsed)
    return result.success ? (result.data as T) : fallback
  } catch {
    return fallback
  }
}

function configApi(): Plugin {
  return {
    name: 'config-api',
    configureServer(server) {
      server.middlewares.use('/api/config', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')

        if (req.method === 'GET') {
          try {
            const config = await readValidatedJson(CONFIG_PATH, masterConfigSchema, defaultMasterConfig())
            res.end(JSON.stringify(config))
          } catch {
            res.end(JSON.stringify(defaultMasterConfig()))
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
            const parsed = masterConfigSchema.safeParse(JSON.parse(body))
            if (!parsed.success) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid master config', ok: false }))
              return
            }
            await writeFile(CONFIG_PATH, JSON.stringify(parsed.data, null, 2) + '\n')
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
            const deck = await readValidatedJson(DECK_PATH, deckConfigSchema, defaultDeckConfig())
            res.end(JSON.stringify(deck))
          } catch {
            res.end(JSON.stringify(defaultDeckConfig()))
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
            const parsed = deckConfigSchema.safeParse(JSON.parse(body))
            if (!parsed.success) {
              res.statusCode = 400
              res.end(JSON.stringify({ error: 'Invalid deck config', ok: false }))
              return
            }
            await writeFile(DECK_PATH, JSON.stringify(parsed.data, null, 2) + '\n')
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
