import { useCallback, useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { useDeckConfig } from '../model/useDeckConfig'
import { DeckExportPanel } from './DeckExportPanel'
import { SlideEditorPanel } from './SlideEditorPanel'
import { SlideListPanel } from './SlideListPanel'
import { SlidePreview } from './SlidePreview'

export function DeckScreen() {
  const { addSlide, deck, loaded, masterConfig, removeSlide, saveDeck, updateSlide } = useDeckConfig()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showExport, setShowExport] = useState(false)

  const selectedSlide = deck.slides.find((s) => s.id === selectedId)

  const handleRemove = useCallback((id: string) => {
    removeSlide(id)
    if (selectedId === id) setSelectedId(null)
  }, [removeSlide, selectedId])

  const handleSlotChange = useCallback((key: string, value: string) => {
    if (!selectedId) return
    const slide = deck.slides.find((s) => s.id === selectedId)
    if (!slide) return
    updateSlide(selectedId, { slots: { ...slide.slots, [key]: value } })
  }, [selectedId, deck.slides, updateSlide])

  const handleLayoutChange = useCallback((layoutId: string) => {
    if (!selectedId) return
    updateSlide(selectedId, { layoutId })
  }, [selectedId, updateSlide])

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
        onAdd={addSlide}
        onRemove={handleRemove}
        onSelect={setSelectedId}
        selectedId={selectedId}
        slides={deck.slides}
      />

      <SlidePreview masterConfig={masterConfig} slide={selectedSlide} />

      <SlideEditorPanel
        onExport={() => setShowExport(true)}
        onLayoutChange={handleLayoutChange}
        onSave={saveDeck}
        onSlotChange={handleSlotChange}
        slide={selectedSlide}
      />

      {showExport && (
        <DeckExportPanel
          deck={deck}
          masterConfig={masterConfig}
          onClose={() => setShowExport(false)}
        />
      )}
    </section>
  )
}
