import { useState } from 'react'

import { AccordionSection } from '@/features/design-token/ui/AccordionSection'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { UI_TIMING } from '@/features/design-token/ui/ui-constants'
import { TextArea } from '@/features/design-token/ui/editors/TextArea'
import { TextInput } from '@/features/design-token/ui/editors/TextInput'
import { SaveStatusBadge } from '@/features/design-token/ui/SaveStatusBadge'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import { getSlotFieldGroup } from '@/features/layout-registry/model/slot-fields'
import type { DeckIssue } from '../model/deck-validation'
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

type SlideEditorPanelProps = {
  onLayoutChange: (layoutId: string) => void
  onSave: () => Promise<void>
  onSlotChange: (key: string, value: string) => void
  saveError?: string | null
  slide: SlideEntry | undefined
  validationIssues: DeckIssue[]
}

export function SlideEditorPanel({
  onLayoutChange,
  onSave,
  onSlotChange,
  saveError,
  validationIssues,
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
      setTimeout(() => setSaved(false), UI_TIMING.TRANSIENT_BADGE_MS)
    } catch {
      setSaved(false)
    } finally {
      setSaving(false)
    }
  }

  if (!slide) {
    return (
      <div
        style={{
          background: editorTheme.background,
          borderLeft: `1px solid ${editorTheme.border}`,
          display: 'grid',
          gridTemplateRows: 'auto 1fr',
        }}
      >
        <div style={{ alignItems: 'center', borderBottom: `1px solid ${editorTheme.border}`, display: 'flex', justifyContent: 'space-between', padding: '6px 12px' }}>
          <span style={{ color: editorTheme.textSecondary, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Slide</span>
          <button disabled={saving} onClick={() => { void handleSave() }} style={{ alignItems: 'center', background: saved ? editorTheme.success : 'transparent', border: 'none', borderRadius: 4, color: saved ? '#fff' : editorTheme.textSecondary, cursor: saving ? 'wait' : 'pointer', display: 'flex', opacity: saving ? 0.5 : 1, padding: 4 }} title={saved ? 'Saved!' : 'Save'} type="button">
            <SaveIcon />
          </button>
        </div>
        <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'center' }}>
          <p style={{ color: editorTheme.textSecondary, fontSize: 11 }}>Select a slide</p>
        </div>
      </div>
    )
  }

  const currentLayout = getLayout(slide.layoutId)
  const fields = currentLayout?.slotSchema ?? []
  const narrationFields = fields.filter((field) => getSlotFieldGroup(field) === 'narration')
  const contentFields = fields.filter((field) => getSlotFieldGroup(field) === 'content')
  const promptFields = fields.filter((field) => getSlotFieldGroup(field) === 'prompt')
  const slideIssues = validationIssues.filter((issue) => issue.slideId === slide.id)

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
        <div style={{ alignItems: 'center', display: 'flex', gap: 8 }}>
          <SaveStatusBadge error={saveError} showSaved={saved} />
          <button
            disabled={saving}
            onClick={() => { void handleSave() }}
            style={{
              alignItems: 'center',
              background: saved ? editorTheme.success : 'transparent',
              border: 'none',
              borderRadius: 4,
              color: saved ? editorTheme.onAccent : editorTheme.textSecondary,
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
        {slideIssues.length > 0 && (
          <div style={{ background: editorTheme.warningSurface, border: `1px solid ${editorTheme.warningBorder}`, borderRadius: 6, color: editorTheme.warning, display: 'grid', fontSize: 10, gap: 4, marginTop: 12, padding: 10 }}>
            {slideIssues.map((issue) => (
              <span key={issue.message}>{issue.message}</span>
            ))}
          </div>
        )}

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

        {narrationFields.length > 0 && (
          <AccordionSection title="Narration">
            {narrationFields.map(renderField)}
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
