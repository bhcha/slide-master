import { useCallback, useEffect, useState } from 'react'

import type { MasterConfig } from '@/features/slide-master/model/types'
import { createDefaultMasterConfig } from '../../slide-master/model/default-config'
import { createDefaultDeckConfig } from './default-deck'
import { sanitizeDeckConfig } from './deck-validation'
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

  const duplicateSlide = useCallback((id: string) => {
    const nextId = generateId()
    setDeck((prev) => {
      const index = prev.slides.findIndex((slide) => slide.id === id)
      if (index < 0) return prev

      const source = prev.slides[index]
      const duplicated: SlideEntry = {
        id: nextId,
        layoutId: source.layoutId,
        slots: structuredClone(source.slots),
      }

      return {
        slides: [
          ...prev.slides.slice(0, index + 1),
          duplicated,
          ...prev.slides.slice(index + 1),
        ],
      }
    })
    return nextId
  }, [])

  const moveSlide = useCallback((id: string, direction: 'down' | 'up') => {
    setDeck((prev) => {
      const index = prev.slides.findIndex((slide) => slide.id === id)
      if (index < 0) return prev

      const targetIndex = direction === 'up' ? index - 1 : index + 1
      if (targetIndex < 0 || targetIndex >= prev.slides.length) return prev

      const slides = [...prev.slides]
      const [slide] = slides.splice(index, 1)
      slides.splice(targetIndex, 0, slide)
      return { slides }
    })
  }, [])

  const updateSlide = useCallback((id: string, updates: Partial<SlideEntry>) => {
    setDeck((prev) => ({
      slides: prev.slides.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }))
  }, [])

  const saveDeck = useCallback(async () => {
    const sanitizedDeck = sanitizeDeckConfig(deck)
    const response = await fetch('/api/deck', {
      body: JSON.stringify(sanitizedDeck),
      headers: { 'Content-Type': 'application/json' },
      method: 'PUT',
    })
    if (!response.ok) {
      const message = await response.text()
      throw new Error(message || 'Failed to save deck.')
    }
    setDeck(sanitizedDeck)
  }, [deck])

  return { addSlide, deck, duplicateSlide, loaded, masterConfig, moveSlide, removeSlide, saveDeck, updateSlide }
}
