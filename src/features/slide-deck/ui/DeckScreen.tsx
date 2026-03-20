import { useCallback, useState } from 'react'

import type { MasterConfig } from '@/features/slide-master/model/types'
import { getDeckIssues, sanitizeSlotsForLayout } from '../model/deck-validation'
import type { DeckConfig, SlideEntry } from '../model/types'
import { SlideEditorPanel } from './SlideEditorPanel'
import { SlideListPanel } from './SlideListPanel'
import { SlidePreview } from './SlidePreview'

const generateId = () => crypto.randomUUID()

type DeckScreenProps = {
  deckConfig: DeckConfig
  masterConfig: MasterConfig
  onDeckChange: (deck: DeckConfig) => void
  onDirtyChange?: () => void
  onSave: () => Promise<void>
  saveError?: string | null
}

export function DeckScreen({ deckConfig, masterConfig, onDeckChange, onDirtyChange, onSave, saveError }: DeckScreenProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const deck = deckConfig
  const selectedSlide = deck.slides.find((s) => s.id === selectedId)
  const validationIssues = getDeckIssues(deck)

  const updateDeck = useCallback((updater: (prev: DeckConfig) => DeckConfig) => {
    onDeckChange(updater(deck))
    onDirtyChange?.()
  }, [deck, onDeckChange, onDirtyChange])

  const handleAdd = useCallback(() => {
    const newSlide: SlideEntry = { id: generateId(), layoutId: '', slots: {} }
    updateDeck((prev) => ({ slides: [...prev.slides, newSlide] }))
    setSelectedId(newSlide.id)
    return newSlide.id
  }, [updateDeck])

  const handleRemove = useCallback((id: string) => {
    const currentIndex = deck.slides.findIndex((slide) => slide.id === id)
    if (selectedId === id) {
      const nextSlide = deck.slides[currentIndex + 1] ?? deck.slides[currentIndex - 1]
      setSelectedId(nextSlide?.id ?? null)
    }
    updateDeck((prev) => ({ slides: prev.slides.filter((s) => s.id !== id) }))
  }, [deck.slides, selectedId, updateDeck])

  const handleDuplicate = useCallback((id: string) => {
    const nextId = generateId()
    updateDeck((prev) => {
      const index = prev.slides.findIndex((s) => s.id === id)
      if (index < 0) return prev
      const source = prev.slides[index]
      const duplicated: SlideEntry = { id: nextId, layoutId: source.layoutId, slots: structuredClone(source.slots) }
      return { slides: [...prev.slides.slice(0, index + 1), duplicated, ...prev.slides.slice(index + 1)] }
    })
    setSelectedId(nextId)
  }, [updateDeck])

  const handleMove = useCallback((id: string, direction: 'down' | 'up') => {
    updateDeck((prev) => {
      const index = prev.slides.findIndex((s) => s.id === id)
      if (index < 0) return prev
      const target = direction === 'up' ? index - 1 : index + 1
      if (target < 0 || target >= prev.slides.length) return prev
      const slides = [...prev.slides]
      const [slide] = slides.splice(index, 1)
      slides.splice(target, 0, slide)
      return { slides }
    })
  }, [updateDeck])

  const handleSlotChange = useCallback((key: string, value: string) => {
    if (!selectedId) return
    updateDeck((prev) => ({
      slides: prev.slides.map((s) =>
        s.id === selectedId ? { ...s, slots: { ...s.slots, [key]: value } } : s
      ),
    }))
  }, [selectedId, updateDeck])

  const handleLayoutChange = useCallback((layoutId: string) => {
    if (!selectedId) return
    updateDeck((prev) => ({
      slides: prev.slides.map((s) =>
        s.id === selectedId ? { ...s, layoutId, slots: sanitizeSlotsForLayout(s.slots, layoutId) } : s
      ),
    }))
  }, [selectedId, updateDeck])

  return (
    <section
      className="deck-layout"
      style={{ display: 'grid', gap: 0, height: '100%', minHeight: 0, overflow: 'hidden', position: 'relative' }}
    >
      <SlideListPanel
        onAdd={handleAdd}
        onDuplicate={handleDuplicate}
        onMove={handleMove}
        onRemove={handleRemove}
        onSelect={setSelectedId}
        selectedId={selectedId}
        slides={deck.slides}
        validationIssues={validationIssues}
      />

      <SlidePreview masterConfig={masterConfig} slide={selectedSlide} />

        <SlideEditorPanel
        onLayoutChange={handleLayoutChange}
        onSave={onSave}
        onSlotChange={handleSlotChange}
        saveError={saveError}
        validationIssues={validationIssues}
        slide={selectedSlide}
      />

    </section>
  )
}
