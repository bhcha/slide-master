import { readFile, writeFile } from 'fs/promises'
import { NextResponse } from 'next/server'
import { join } from 'path'

const DATA_DIR = join(process.cwd(), 'data')
const TOKENS_PATH = join(DATA_DIR, 'slide-tokens.json')
const FRAME_PATH = join(DATA_DIR, 'frame-config.json')

export async function GET() {
  try {
    const [tokensRaw, frameRaw] = await Promise.all([
      readFile(TOKENS_PATH, 'utf-8').catch(() => null),
      readFile(FRAME_PATH, 'utf-8').catch(() => null),
    ])

    return NextResponse.json({
      frame: frameRaw ? JSON.parse(frameRaw) : null,
      tokens: tokensRaw ? JSON.parse(tokensRaw) : null,
    })
  } catch {
    return NextResponse.json({ frame: null, tokens: null })
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    const { frame, tokens } = body

    await Promise.all([
      tokens && writeFile(TOKENS_PATH, JSON.stringify(tokens, null, 2) + '\n'),
      frame && writeFile(FRAME_PATH, JSON.stringify(frame, null, 2) + '\n'),
    ])

    return NextResponse.json({ ok: true })
  } catch (error) {
    return NextResponse.json(
      { error: String(error), ok: false },
      { status: 500 }
    )
  }
}
