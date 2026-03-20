import type { MasterConfig } from '@/features/slide-master/model/types'
import type { DeckConfig } from '@/features/slide-deck/model/types'
import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import { createDefaultDeckConfig } from '@/features/slide-deck/model/default-deck'

const MASTER_KEY = 'slide-master-config'
const DECK_KEY = 'slide-deck-config'

export function loadMasterConfig(): MasterConfig {
  try {
    const raw = localStorage.getItem(MASTER_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return createDefaultMasterConfig()
}

export function saveMasterConfig(config: MasterConfig): void {
  localStorage.setItem(MASTER_KEY, JSON.stringify(config))
}

export function loadDeckConfig(): DeckConfig {
  try {
    const raw = localStorage.getItem(DECK_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return createDefaultDeckConfig()
}

export function saveDeckConfig(config: DeckConfig): void {
  localStorage.setItem(DECK_KEY, JSON.stringify(config))
}

export function importFromJson(json: string): { deck?: DeckConfig; master?: MasterConfig } {
  const data = JSON.parse(json)
  const result: { deck?: DeckConfig; master?: MasterConfig } = {}

  // Integrated export format
  if (data.master?.masterConfig) {
    result.master = data.master.masterConfig
  }
  if (data.deck?.slides) {
    result.deck = { slides: data.deck.slides.map((s: { content?: Record<string,string>; id: string; layoutId: string; narration?: string; prompts?: Record<string,string> }) => ({
      id: s.id,
      layoutId: s.layoutId,
      slots: { ...s.content, ...s.prompts, ...(s.narration ? { narration: s.narration } : {}) },
    })) }
  }

  // Direct format (master-config.json / deck.json)
  if (data.tokens && data.frame) {
    result.master = data as MasterConfig
  }
  if (data.slides && !data.deck) {
    result.deck = data as DeckConfig
  }

  return result
}
