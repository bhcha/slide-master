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
  version: 2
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
    version: 2,
  }
}

function parseProjectJson(json: string): ProjectFile {
  const raw = JSON.parse(json) as unknown
  return migrateProjectFile(raw)
}

function parseLegacyDeck(rawDeck: unknown): DeckConfig {
  if (
    typeof rawDeck !== 'object' ||
    rawDeck === null ||
    !('slides' in rawDeck) ||
    !Array.isArray(rawDeck.slides)
  ) {
    return createDefaultDeckConfig()
  }

  return deckConfigSchema.parse({
    slides: rawDeck.slides.map((s) => {
      const slide = s as {
        content?: Record<string, string>
        id: string
        layoutId: string
        narration?: string
        prompts?: Record<string, string>
      }

      return {
        id: slide.id,
        layoutId: slide.layoutId,
        slots: {
          ...slide.content,
          ...slide.prompts,
          ...(slide.narration ? { narration: slide.narration } : {}),
        },
      }
    }),
  })
}

function migrateV1ProjectFile(raw: {
  deck?: { slides?: unknown[] }
  master: { masterConfig: unknown }
}): ProjectFile {
  return {
    deck: parseLegacyDeck(raw.deck),
    master: masterConfigSchema.parse(raw.master.masterConfig) as MasterConfig,
    version: 2,
  }
}

function migrateLegacyMasterFile(raw: MasterConfig): ProjectFile {
  return {
    deck: createDefaultDeckConfig(),
    master: masterConfigSchema.parse({
      frame: raw.frame,
      layouts: raw.layouts ?? {},
      tokens: raw.tokens,
    }) as MasterConfig,
    version: 2,
  }
}

export function migrateProjectFile(raw: unknown): ProjectFile {
  const projectResult = projectFileSchema.safeParse(raw)
  if (projectResult.success) {
    return projectResult.data as ProjectFile
  }

  if (
    typeof raw === 'object' &&
    raw !== null &&
    'master' in raw &&
    typeof raw.master === 'object' &&
    raw.master !== null &&
    'masterConfig' in raw.master
  ) {
    return migrateV1ProjectFile(raw as {
      deck?: { slides?: unknown[] }
      master: { masterConfig: unknown }
    })
  }

  if (
    typeof raw === 'object' &&
    raw !== null &&
    'tokens' in raw &&
    'frame' in raw
  ) {
    return migrateLegacyMasterFile(raw as MasterConfig)
  }

  throw new Error('Unrecognized file format')
}
