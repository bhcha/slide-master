import { useCallback, useEffect, useState } from 'react'

import { baseSlideTokens } from '@/features/design-token/model'
import { defaultFrameConfig } from '@/features/slide-master/model/constants'
import type { MasterConfig } from '@/features/slide-master/model/types'
import type { DeckConfig, SlideEntry } from './types'

let idCounter = 0
const generateId = () => `slide-${Date.now()}-${++idCounter}`

export function useDeckConfig() {
  const [deck, setDeck] = useState<DeckConfig>({ slides: [] })
  const [masterConfig, setMasterConfig] = useState<MasterConfig | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    let cancelled = false
    Promise.all([
      fetch('/api/deck').then((r) => r.json()).catch(() => ({ slides: [] })),
      fetch('/api/config').then((r) => r.json()).catch(() => null),
    ]).then(([deckData, configData]) => {
      if (cancelled) return
      setDeck(deckData)
      setMasterConfig(
        configData?.tokens
          ? { frame: configData.frame ?? defaultFrameConfig, layouts: configData.layouts ?? {}, tokens: configData.tokens }
          : { frame: defaultFrameConfig, layouts: {}, tokens: JSON.parse(JSON.stringify(baseSlideTokens)) }
      )
      setLoaded(true)
    })
    return () => { cancelled = true }
  }, [])

  const addSlide = useCallback((layoutId: string) => {
    const newSlide: SlideEntry = { id: generateId(), layoutId, slots: {} }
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
