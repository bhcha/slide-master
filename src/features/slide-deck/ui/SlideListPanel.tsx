import { useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { getAllLayouts } from '@/features/layout-registry/model/registry'
import type { SlideEntry } from '../model/types'

type SlideListPanelProps = {
  onAdd: (layoutId: string) => string
  onRemove: (id: string) => void
  onSelect: (id: string) => void
  selectedId: string | null
  slides: SlideEntry[]
}

export function SlideListPanel({
  onAdd,
  onRemove,
  onSelect,
  selectedId,
  slides,
}: SlideListPanelProps) {
  const [showPicker, setShowPicker] = useState(false)
  const layouts = getAllLayouts()

  const handleAdd = (layoutId: string) => {
    const newId = onAdd(layoutId)
    onSelect(newId)
    setShowPicker(false)
  }

  return (
    <div
      style={{
        background: editorTheme.background,
        borderRight: `1px solid ${editorTheme.border}`,
        display: 'grid',
        gridTemplateRows: 'minmax(0, 1fr) auto',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {/* Slide list */}
      <div style={{ overflowY: 'auto', padding: '8px' }}>
        {slides.length === 0 && (
          <p style={{ color: editorTheme.textSecondary, fontSize: 11, padding: 8, textAlign: 'center' }}>
            No slides yet
          </p>
        )}
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            onClick={() => onSelect(slide.id)}
            style={{
              alignItems: 'center',
              background: selectedId === slide.id ? editorTheme.surface : 'transparent',
              border: selectedId === slide.id ? `1px solid ${editorTheme.primary}` : `1px solid ${editorTheme.border}`,
              borderRadius: 6,
              cursor: 'pointer',
              display: 'flex',
              gap: 6,
              justifyContent: 'space-between',
              marginBottom: 4,
              padding: '8px 10px',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ color: editorTheme.textPrimary, fontSize: 11, fontWeight: 600 }}>
                {index + 1}. {layouts.find((l) => l.id === slide.layoutId)?.label ?? slide.layoutId}
              </div>
              <div style={{ color: editorTheme.textSecondary, fontSize: 9, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {Object.values(slide.slots).filter(Boolean).join(' / ') || 'Empty'}
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onRemove(slide.id) }}
              style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 12, padding: 2 }}
              type="button"
            >
              x
            </button>
          </div>
        ))}
      </div>

      {/* Add button */}
      <div style={{ borderTop: `1px solid ${editorTheme.border}`, padding: 8, position: 'relative' }}>
        <button
          onClick={() => setShowPicker((v) => !v)}
          style={{
            background: editorTheme.primary,
            border: 'none',
            borderRadius: 6,
            color: '#fff',
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: 600,
            padding: '8px 0',
            width: '100%',
          }}
          type="button"
        >
          + Add Slide
        </button>

        {showPicker && (
          <div
            style={{
              background: editorTheme.surface,
              border: `1px solid ${editorTheme.border}`,
              borderRadius: 6,
              bottom: '100%',
              boxShadow: '0 -4px 12px rgba(0,0,0,0.3)',
              display: 'grid',
              gap: 2,
              left: 8,
              marginBottom: 4,
              padding: 4,
              position: 'absolute',
              right: 8,
              zIndex: 10,
            }}
          >
            {layouts.map((l) => (
              <button
                key={l.id}
                onClick={() => handleAdd(l.id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderRadius: 4,
                  color: editorTheme.textPrimary,
                  cursor: 'pointer',
                  fontSize: 11,
                  padding: '6px 8px',
                  textAlign: 'left',
                }}
                type="button"
              >
                {l.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
