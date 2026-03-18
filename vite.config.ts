import { readFile, writeFile } from 'fs/promises'
import { join } from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const DATA_DIR = join(process.cwd(), 'data')
const TOKENS_PATH = join(DATA_DIR, 'slide-tokens.json')
const FRAME_PATH = join(DATA_DIR, 'frame-config.json')

function configApi(): Plugin {
  return {
    name: 'config-api',
    configureServer(server) {
      server.middlewares.use('/api/config', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')

        if (req.method === 'GET') {
          try {
            const [tokensRaw, frameRaw] = await Promise.all([
              readFile(TOKENS_PATH, 'utf-8').catch(() => null),
              readFile(FRAME_PATH, 'utf-8').catch(() => null),
            ])
            res.end(
              JSON.stringify({
                frame: frameRaw ? JSON.parse(frameRaw) : null,
                tokens: tokensRaw ? JSON.parse(tokensRaw) : null,
              })
            )
          } catch {
            res.end(JSON.stringify({ frame: null, tokens: null }))
          }
          return
        }

        if (req.method === 'PUT') {
          try {
            const chunks: Buffer[] = []
            for await (const chunk of req) {
              chunks.push(chunk as Buffer)
            }
            const body = JSON.parse(Buffer.concat(chunks).toString())
            const { frame, tokens } = body

            await Promise.all([
              tokens &&
                writeFile(TOKENS_PATH, JSON.stringify(tokens, null, 2) + '\n'),
              frame &&
                writeFile(FRAME_PATH, JSON.stringify(frame, null, 2) + '\n'),
            ])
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
  plugins: [react(), configApi()],
  resolve: {
    alias: {
      '@': join(process.cwd(), 'src'),
    },
  },
})
