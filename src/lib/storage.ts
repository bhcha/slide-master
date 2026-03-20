import type { DeckConfig } from '@/features/slide-deck/model/types'
import { createDefaultDeckConfig } from '@/features/slide-deck/model/default-deck'
import { exportMasterStylesheet } from '@/features/design-token/model/export-tokens'
import { deckConfigSchema, masterConfigSchema, projectFileSchema } from '@/features/design-token/model/schema'
import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import type { MasterConfig } from '@/features/slide-master/model/types'

export function isFileSystemSupported(): boolean {
  return 'showOpenFilePicker' in window && 'showSaveFilePicker' in window
}

export type ProjectFile = {
  css?: string
  deck: DeckConfig
  master: MasterConfig
  version?: number
}

const FILE_OPTS = {
  types: [{
    accept: { 'application/json': ['.json' as const] },
    description: 'Slide Master Project',
  }],
}

const DEFAULT_PROJECT_FILE_NAME = 'slide-project.json'

let currentFileHandle: FileSystemFileHandle | null = null

export function getCurrentFileName(): string | null {
  return currentFileHandle?.name ?? null
}

export async function openProjectFile(): Promise<ProjectFile> {
  const [handle] = await window.showOpenFilePicker(FILE_OPTS)
  currentFileHandle = handle
  const file = await handle.getFile()
  const text = await file.text()
  return parseProjectJson(text)
}

function buildSaveData(data: ProjectFile): ProjectFile {
  return {
    css: exportMasterStylesheet(data.master),
    deck: data.deck,
    master: data.master,
    version: 2,
  }
}

export async function saveProjectFile(data: ProjectFile): Promise<void> {
  if (!currentFileHandle) {
    return saveProjectFileAs(data)
  }
  const saveData = buildSaveData(data)
  const writable = await currentFileHandle.createWritable()
  await writable.write(JSON.stringify(saveData, null, 2))
  await writable.close()
}

export async function saveProjectFileAs(data: ProjectFile): Promise<void> {
  const handle = await window.showSaveFilePicker({
    ...FILE_OPTS,
    suggestedName: DEFAULT_PROJECT_FILE_NAME,
  })
  currentFileHandle = handle
  const saveData = buildSaveData(data)
  const writable = await handle.createWritable()
  await writable.write(JSON.stringify(saveData, null, 2))
  await writable.close()
}

export function newProject(): ProjectFile {
  currentFileHandle = null
  return {
    deck: createDefaultDeckConfig(),
    master: createDefaultMasterConfig(),
  }
}

function parseProjectJson(json: string): ProjectFile {
  const raw = JSON.parse(json) as unknown
  return migrateProjectFile(raw)
}

function migrateProjectFile(raw: unknown): ProjectFile {
  // v2 (current format)
  const projectResult = projectFileSchema.safeParse(raw)
  if (projectResult.success) {
    return projectResult.data as ProjectFile
  }

  // v1 (master.masterConfig pattern)
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'master' in raw &&
    typeof raw.master === 'object' &&
    raw.master !== null &&
    'masterConfig' in raw.master
  ) {
    const root = raw as {
      deck?: { slides?: unknown[] }
      master: { masterConfig: unknown }
    }
    const legacyMaster = masterConfigSchema.parse(root.master.masterConfig) as MasterConfig
    const legacyDeck = (
      typeof root.deck === 'object' &&
      root.deck !== null &&
      Array.isArray(root.deck.slides)
    )
      ? {
        slides: root.deck.slides.map((s) => {
          const slide = s as { content?: Record<string, string>; id: string; layoutId: string; narration?: string; prompts?: Record<string, string> }
          return {
            id: slide.id,
            layoutId: slide.layoutId,
            slots: { ...slide.content, ...slide.prompts, ...(slide.narration ? { narration: slide.narration } : {}) },
          }
        }),
      }
      : createDefaultDeckConfig()

    return {
      deck: deckConfigSchema.parse(legacyDeck),
      master: legacyMaster,
    }
  }

  // legacy (tokens + frame only)
  if (
    typeof raw === 'object' &&
    raw !== null &&
    'tokens' in raw &&
    'frame' in raw
  ) {
    return {
      deck: createDefaultDeckConfig(),
      master: masterConfigSchema.parse({
        frame: (raw as MasterConfig).frame,
        layouts: (raw as Partial<MasterConfig>).layouts ?? {},
        tokens: (raw as MasterConfig).tokens,
      }) as MasterConfig,
    }
  }

  throw new Error('Unrecognized file format')
}
