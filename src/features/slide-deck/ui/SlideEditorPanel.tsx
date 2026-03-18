import { useState } from 'react'

import { AccordionSection } from '@/features/design-token/ui/AccordionSection'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { TextArea } from '@/features/design-token/ui/editors/TextArea'
import { TextInput } from '@/features/design-token/ui/editors/TextInput'
import { getAllLayouts } from '@/features/layout-registry/model/registry'
import { layoutSlotSchema } from '../model/slot-schema'
import type { SlideEntry } from '../model/types'

function SaveIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  )
}

function ExportIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  )
}

type SlideEditorPanelProps = {
  onExport: () => void
  onLayoutChange: (layoutId: string) => void
  onSave: () => Promise<void>
  onSlotChange: (key: string, value: string) => void
  slide: SlideEntry | undefined
}

export function SlideEditorPanel({
  onExport,
  onLayoutChange,
  onSave,
  onSlotChange,
  slide,
}: SlideEditorPanelProps) {
  const layouts = getAllLayouts()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    try {
      await onSave()
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } finally {
      setSaving(false)
    }
  }

  if (!slide) {
    return (
      <div
        style={{
          alignItems: 'center',
          background: editorTheme.background,
          borderLeft: `1px solid ${editorTheme.border}`,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <p style={{ color: editorTheme.textSecondary, fontSize: 11 }}>Select a slide</p>
      </div>
    )
  }

  const fields = layoutSlotSchema[slide.layoutId] ?? []
  const contentFields = fields.filter((f) => f.type === 'content')
  const promptFields = fields.filter((f) => f.type === 'prompt')

  const renderField = (field: typeof fields[number]) => {
    if (field.multiline) {
      return (
        <TextArea
          key={field.key}
          label={field.label}
          onChange={(v) => onSlotChange(field.key, v)}
          placeholder={field.label}
          value={slide.slots[field.key] ?? ''}
        />
      )
    }
    return (
      <TextInput
        key={field.key}
        label={field.label}
        onChange={(v) => onSlotChange(field.key, v)}
        placeholder={field.label}
        value={slide.slots[field.key] ?? ''}
      />
    )
  }

  return (
    <aside
      style={{
        background: editorTheme.background,
        borderLeft: `1px solid ${editorTheme.border}`,
        display: 'grid',
        gridTemplateRows: 'auto auto minmax(0, 1fr)',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {/* Header: title + save/export */}
      <div
        style={{
          alignItems: 'center',
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          padding: '6px 12px',
        }}
      >
        <span style={{ color: editorTheme.textSecondary, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Slide
        </span>
        <div style={{ display: 'flex', gap: 2 }}>
          <button
            disabled={saving}
            onClick={handleSave}
            style={{
              alignItems: 'center',
              background: saved ? '#2d8a4e' : 'transparent',
              border: 'none',
              borderRadius: 4,
              color: saved ? '#fff' : editorTheme.textSecondary,
              cursor: saving ? 'wait' : 'pointer',
              display: 'flex',
              opacity: saving ? 0.5 : 1,
              padding: 4,
            }}
            title={saved ? 'Saved!' : 'Save'}
            type="button"
          >
            <SaveIcon />
          </button>
          <button
            onClick={onExport}
            style={{
              alignItems: 'center',
              background: 'transparent',
              border: 'none',
              borderRadius: 4,
              color: editorTheme.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              padding: 4,
            }}
            title="Export"
            type="button"
          >
            <ExportIcon />
          </button>
        </div>
      </div>

      {/* Layout selector */}
      <div style={{ borderBottom: `1px solid ${editorTheme.border}`, padding: '8px 12px' }}>
        <label style={{ display: 'grid', gap: 4 }}>
          <span style={{ color: editorTheme.textSecondary, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Layout
          </span>
          <select
            onChange={(e) => onLayoutChange(e.target.value)}
            style={{
              background: editorTheme.inputBackground,
              border: `1px solid ${slide.layoutId ? editorTheme.border : editorTheme.primary}`,
              borderRadius: 4,
              color: slide.layoutId ? editorTheme.textPrimary : editorTheme.textSecondary,
              fontSize: 11,
              height: 26,
              padding: '0 4px',
              width: '100%',
            }}
            value={slide.layoutId}
          >
            <option disabled value="">Select layout...</option>
            {layouts.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Slot fields */}
      <div style={{ alignContent: 'start', display: 'grid', gap: 0, overflowY: 'auto', padding: '0 12px 12px' }}>
        {!slide.layoutId && (
          <p style={{ color: editorTheme.textSecondary, fontSize: 11, padding: '12px 0' }}>
            Select a layout to start editing
          </p>
        )}

        {contentFields.length > 0 && (
          <AccordionSection title="Content">
            {contentFields.map(renderField)}
          </AccordionSection>
        )}

        {promptFields.length > 0 && (
          <AccordionSection title="Prompt">
            {promptFields.map(renderField)}
          </AccordionSection>
        )}

        {slide.layoutId && fields.length === 0 && (
          <p style={{ color: editorTheme.textSecondary, fontSize: 11, padding: '12px 0' }}>
            No editable slots for this layout
          </p>
        )}
      </div>
    </aside>
  )
}
