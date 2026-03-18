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
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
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

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    try {
      await saveDeck()
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } finally {
      setSaving(false)
    }
  }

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
        onLayoutChange={handleLayoutChange}
        onSlotChange={handleSlotChange}
        slide={selectedSlide}
      />

      {/* Floating buttons */}
      <div
        style={{
          bottom: 16,
          display: 'flex',
          gap: 8,
          left: '50%',
          position: 'absolute',
          transform: 'translateX(-50%)',
          zIndex: 10,
        }}
      >
        <button
          disabled={saving}
          onClick={handleSave}
          style={{
            background: saved ? '#2d8a4e' : editorTheme.primary,
            border: 'none',
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            color: '#fff',
            cursor: saving ? 'wait' : 'pointer',
            fontSize: 12,
            fontWeight: 600,
            opacity: saving ? 0.5 : 1,
            padding: '8px 24px',
          }}
          type="button"
        >
          {saved ? 'Saved!' : 'Save'}
        </button>
        <button
          onClick={() => setShowExport(true)}
          style={{
            background: editorTheme.surface,
            border: `1px solid ${editorTheme.border}`,
            borderRadius: 8,
            boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            color: editorTheme.textPrimary,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            padding: '8px 24px',
          }}
          type="button"
        >
          Export
        </button>
      </div>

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
