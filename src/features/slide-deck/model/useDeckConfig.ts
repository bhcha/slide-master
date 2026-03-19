import { useCallback, useEffect, useState } from 'react'

import { createDefaultDeckConfig } from './default-deck'
import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import type { MasterConfig } from '@/features/slide-master/model/types'
import type { DeckConfig, SlideEntry } from './types'

let idCounter = 0
const generateId = () => `slide-${Date.now()}-${++idCounter}`

export function useDeckConfig() {
  const [deck, setDeck] = useState<DeckConfig>(createDefaultDeckConfig())
  const [masterConfig, setMasterConfig] = useState<MasterConfig | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('/api/deck').then((r) => r.json()).catch(() => createDefaultDeckConfig()),
      fetch('/api/config').then((r) => r.json()).catch(() => null),
    ]).then(([deckData, configData]) => {
      if (cancelled) return
      setDeck(deckData)
      setMasterConfig(
        configData?.tokens
          ? { frame: configData.frame, layouts: configData.layouts, tokens: configData.tokens }
          : createDefaultMasterConfig()
      )
      setLoaded(true)
    })
    return () => { cancelled = true }
  }, [])

  const addSlide = useCallback(() => {
    const newSlide: SlideEntry = { id: generateId(), layoutId: '', slots: {} }
    setDeck((prev) => ({ slides: [...prev.slides, newSlide] }))
    return newSlide.id
  }, [])

  const removeSlide = useCallback((id: string) => {
    setDeck((prev) => ({ slides: prev.slides.filter((s) => s.id !== id) }))
  }, [])

  const updateSlide = useCallback((id: string, updates: Partial<SlideEntry>) => {
    setDeck((prev) => ({
      slides: prev.slides.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }))
  }, [])

  const saveDeck = useCallback(async () => {
    await fetch('/api/deck', {
      body: JSON.stringify(deck),
      headers: { 'Content-Type': 'application/json' },
      method: 'PUT',
    })
  }, [deck])

  return { addSlide, deck, loaded, masterConfig, removeSlide, saveDeck, updateSlide }
}
