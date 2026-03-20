import type { MouseEvent } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { getAllLayouts } from '@/features/layout-registry/model/registry'
import type { DeckIssue } from '../model/deck-validation'
import type { SlideEntry } from '../model/types'

type SlideActionButtonProps = {
  disabled?: boolean
  icon: React.ReactNode
  label: string
  onClick: (event: MouseEvent<HTMLButtonElement>) => void
}

function SlideActionButton({ disabled = false, icon, label, onClick }: SlideActionButtonProps) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      style={{
        background: editorTheme.inputBackground,
        border: `1px solid ${editorTheme.border}`,
        borderRadius: 4,
        color: disabled ? editorTheme.textSecondary : editorTheme.textSecondary,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontSize: 9,
        fontWeight: 700,
        minWidth: 20,
        opacity: disabled ? 0.45 : 1,
        padding: '2px 0',
      }}
      title={label}
      type="button"
    >
      <span aria-hidden="true" style={{ display: 'inline-flex', fontSize: 11, lineHeight: 1 }}>
        {icon}
      </span>
    </button>
  )
}

type SlideListPanelProps = {
  onAdd: () => string
  onDuplicate: (id: string) => void
  onMove: (id: string, direction: 'down' | 'up') => void
  onRemove: (id: string) => void
  onSelect: (id: string) => void
  selectedId: string | null
  slides: SlideEntry[]
  validationIssues: DeckIssue[]
}

export function SlideListPanel({
  onAdd,
  onDuplicate,
  onMove,
  onRemove,
  onSelect,
  selectedId,
  slides,
  validationIssues,
}: SlideListPanelProps) {
  const layouts = getAllLayouts()

  const handleAdd = () => {
    const newId = onAdd()
    onSelect(newId)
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
              background: selectedId === slide.id ? editorTheme.surface : 'transparent',
              border: selectedId === slide.id ? `1px solid ${editorTheme.primary}` : `1px solid ${editorTheme.border}`,
              borderRadius: 6,
              cursor: 'pointer',
              display: 'grid',
              gap: 6,
              marginBottom: 4,
              padding: '8px 10px',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ color: editorTheme.textPrimary, fontSize: 11, fontWeight: 600 }}>
                {index + 1}. {slide.layoutId ? (layouts.find((l) => l.id === slide.layoutId)?.label ?? slide.layoutId) : 'No layout'}
              </div>
              {validationIssues.some((issue) => issue.slideId === slide.id) && (
                <div style={{ color: editorTheme.warning, fontSize: 9, fontWeight: 600 }}>
                  Needs attention
                </div>
              )}
              <div style={{ color: editorTheme.textSecondary, fontSize: 9, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {Object.values(slide.slots).filter(Boolean).join(' / ') || 'Empty'}
              </div>
            </div>
            <div style={{ borderTop: `1px solid ${editorTheme.border}`, display: 'grid', gap: 4, paddingTop: 6 }}>
              <div style={{ display: 'grid', gap: 4, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                <SlideActionButton
                  disabled={index === 0}
                  icon="↑"
                  label="Up"
                  onClick={(e) => { e.stopPropagation(); onMove(slide.id, 'up') }}
                />
                <SlideActionButton
                  disabled={index === slides.length - 1}
                  icon="↓"
                  label="Dn"
                  onClick={(e) => { e.stopPropagation(); onMove(slide.id, 'down') }}
                />
              </div>
              <div style={{ display: 'grid', gap: 4, gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
                <SlideActionButton
                  icon="⧉"
                  label="Dup"
                  onClick={(e) => { e.stopPropagation(); onDuplicate(slide.id) }}
                />
                <SlideActionButton
                  icon="×"
                  label="Del"
                  onClick={(e) => { e.stopPropagation(); onRemove(slide.id) }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add button */}
      <div style={{ borderTop: `1px solid ${editorTheme.border}`, padding: 8 }}>
        <button
          onClick={handleAdd}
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
      </div>
    </div>
  )
}
