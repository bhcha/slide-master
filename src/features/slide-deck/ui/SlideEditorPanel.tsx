import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { TextArea } from '@/features/design-token/ui/editors/TextArea'
import { TextInput } from '@/features/design-token/ui/editors/TextInput'
import { getAllLayouts } from '@/features/layout-registry/model/registry'
import { layoutSlotSchema } from '../model/slot-schema'
import type { SlideEntry } from '../model/types'

type SlideEditorPanelProps = {
  onLayoutChange: (layoutId: string) => void
  onSlotChange: (key: string, value: string) => void
  slide: SlideEntry | undefined
}

export function SlideEditorPanel({
  onLayoutChange,
  onSlotChange,
  slide,
}: SlideEditorPanelProps) {
  const layouts = getAllLayouts()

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
        gridTemplateRows: 'auto minmax(0, 1fr)',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {/* Header: layout selector */}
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
      <div style={{ alignContent: 'start', display: 'grid', gap: 12, overflowY: 'auto', padding: '12px' }}>
        {!slide.layoutId && (
          <p style={{ color: editorTheme.textSecondary, fontSize: 11 }}>
            Select a layout to start editing
          </p>
        )}

        {contentFields.length > 0 && (
          <div style={{ display: 'grid', gap: 6 }}>
            <span style={{ color: editorTheme.textSecondary, fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Content
            </span>
            {contentFields.map(renderField)}
          </div>
        )}

        {promptFields.length > 0 && (
          <div style={{ display: 'grid', gap: 6 }}>
            <div style={{ alignItems: 'center', display: 'flex', gap: 6 }}>
              <span style={{ color: editorTheme.primary, fontSize: 10, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                Prompt
              </span>
              <span style={{ background: editorTheme.primary, borderRadius: 3, color: '#fff', fontSize: 8, fontWeight: 700, padding: '1px 4px' }}>
                AI
              </span>
            </div>
            {promptFields.map(renderField)}
          </div>
        )}

        {slide.layoutId && fields.length === 0 && (
          <p style={{ color: editorTheme.textSecondary, fontSize: 11 }}>
            No editable slots for this layout
          </p>
        )}
      </div>
    </aside>
  )
}
