import type { DeckConfig } from '@/features/slide-deck/model/types'
import { createDefaultDeckConfig } from '@/features/slide-deck/model/default-deck'
import { exportMasterStylesheet } from '@/features/design-token/model/export-tokens'
import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import type { MasterConfig } from '@/features/slide-master/model/types'

// --- File System Access API ---

export function isFileSystemSupported(): boolean {
  return 'showOpenFilePicker' in window && 'showSaveFilePicker' in window
}

export type ProjectFile = {
  css?: string
  deck: DeckConfig
  master: MasterConfig
}

const FILE_OPTS = {
  types: [{
    accept: { 'application/json': ['.json' as const] },
    description: 'Slide Master Project',
  }],
}

let currentFileHandle: FileSystemFileHandle | null = null

export function getCurrentFileName(): string | null {
  return currentFileHandle?.name ?? null
}

export function hasOpenFile(): boolean {
  return currentFileHandle !== null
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
    suggestedName: 'slide-project.json',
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

// --- Auto-save (localStorage backup) ---

const AUTOSAVE_KEY = 'slide-master-autosave'

export function autoSave(data: ProjectFile): void {
  try {
    localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(data))
  } catch { /* quota exceeded, ignore */ }
}

export function loadAutoSave(): ProjectFile | null {
  try {
    const raw = localStorage.getItem(AUTOSAVE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return null
}

export function clearAutoSave(): void {
  localStorage.removeItem(AUTOSAVE_KEY)
}

// --- Parse project JSON (supports multiple formats) ---

function parseProjectJson(json: string): ProjectFile {
  const data = JSON.parse(json)

  // Our project file format { master, deck }
  if (data.master && data.deck) {
    return data as ProjectFile
  }

  // Integrated export format { master: { masterConfig, css }, deck: { slides } }
  if (data.master?.masterConfig) {
    return {
      master: data.master.masterConfig,
      deck: data.deck?.slides ? {
        slides: data.deck.slides.map((s: { content?: Record<string,string>; id: string; layoutId: string; narration?: string; prompts?: Record<string,string> }) => ({
          id: s.id,
          layoutId: s.layoutId,
          slots: { ...s.content, ...s.prompts, ...(s.narration ? { narration: s.narration } : {}) },
        })),
      } : createDefaultDeckConfig(),
    }
  }

  // Direct master config format { tokens, frame, layouts }
  if (data.tokens && data.frame) {
    return {
      master: data as MasterConfig,
      deck: createDefaultDeckConfig(),
    }
  }

  throw new Error('Unrecognized file format')
}
