import { useCallback, useEffect, useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { useDeckConfig } from '../model/useDeckConfig'
import { DeckExportPanel } from './DeckExportPanel'
import { SlideEditorPanel } from './SlideEditorPanel'
import { SlideListPanel } from './SlideListPanel'
import { SlidePreview } from './SlidePreview'

type DeckScreenProps = {
  onCloseExport?: () => void
  onDirtyChange?: (dirty: boolean) => void
  showExport?: boolean
}

export function DeckScreen({ onCloseExport, onDirtyChange, showExport }: DeckScreenProps) {
  const { addSlide, deck, loaded, masterConfig, removeSlide, saveDeck, updateSlide } = useDeckConfig()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)

  const markDirty = useCallback(() => {
    setDirty(true)
    onDirtyChange?.(true)
  }, [onDirtyChange])

  const selectedSlide = deck.slides.find((s) => s.id === selectedId)

  const handleRemove = useCallback((id: string) => {
    removeSlide(id)
    if (selectedId === id) setSelectedId(null)
    markDirty()
  }, [removeSlide, selectedId, markDirty])

  const handleAdd = useCallback(() => {
    const newId = addSlide()
    setSelectedId(newId)
    markDirty()
    return newId
  }, [addSlide, markDirty])

  const handleSlotChange = useCallback((key: string, value: string) => {
    if (!selectedId) return
    const slide = deck.slides.find((s) => s.id === selectedId)
    if (!slide) return
    updateSlide(selectedId, { slots: { ...slide.slots, [key]: value } })
    markDirty()
  }, [selectedId, deck.slides, updateSlide, markDirty])

  const handleLayoutChange = useCallback((layoutId: string) => {
    if (!selectedId) return
    updateSlide(selectedId, { layoutId })
    markDirty()
  }, [selectedId, updateSlide, markDirty])

  const handleSave = useCallback(async () => {
    await saveDeck()
    setDirty(false)
    onDirtyChange?.(false)
  }, [saveDeck, onDirtyChange])

  // Browser beforeunload warning
  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  if (!loaded || !masterConfig) {
    return (
      <div style={{ alignItems: 'center', display: 'flex', height: '100%', justifyContent: 'center' }}>
        <p style={{ color: editorTheme.textSecondary, fontSize: 14 }}>Loading...</p>
      </div>
    )
  }

  return (
    <section
      className="deck-layout"
      style={{ display: 'grid', gap: 0, height: '100%', minHeight: 0, overflow: 'hidden', position: 'relative' }}
    >
      <SlideListPanel
        onAdd={handleAdd}
        onRemove={handleRemove}
        onSelect={setSelectedId}
        selectedId={selectedId}
        slides={deck.slides}
      />

      <SlidePreview masterConfig={masterConfig} slide={selectedSlide} />

      <SlideEditorPanel
        onLayoutChange={handleLayoutChange}
        onSave={handleSave}
        onSlotChange={handleSlotChange}
        slide={selectedSlide}
      />

      {showExport && masterConfig && (
        <DeckExportPanel
          deck={deck}
          masterConfig={masterConfig}
          onClose={() => onCloseExport?.()}
        />
      )}
    </section>
  )
}
