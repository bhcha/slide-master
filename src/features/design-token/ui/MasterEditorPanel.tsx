import { useState } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { DeepPartial } from '@/features/design-token/model/deep-merge'
import type { LayoutDefinition } from '@/features/layout-registry/model/types'
import type { FrameConfig, LayoutConfig, MasterConfig } from '@/features/slide-master/model/types'
import { AccordionSection } from './AccordionSection'
import { CssExportBlock } from './CssExportBlock'
import { editorTheme } from './editor-theme'
import { ColorInput } from './editors/ColorInput'
import { NumberInput } from './editors/NumberInput'
import { SegmentButton } from './editors/SegmentButton'
import { TextInput } from './editors/TextInput'
import { ToggleRow } from './editors/ToggleRow'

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

function LayoutIcon({ features, selected }: { features: { footer?: boolean; header?: boolean }; selected: boolean }) {
  const c = selected ? editorTheme.primary : editorTheme.textSecondary
  const bg = selected ? editorTheme.surface : editorTheme.inputBackground
  return (
    <svg fill="none" height={28} viewBox="0 0 36 28" width={36}>
      <rect fill={bg} height={26} rx={3} stroke={c} strokeWidth={0.5} width={34} x={1} y={1} />
      {features.header && <rect fill={c} height={4} opacity={0.6} rx={1} width={28} x={4} y={4} />}
      <rect fill={c} height={features.header && features.footer ? 10 : 18} opacity={0.3} rx={1} width={28} x={4} y={features.header ? 10 : 4} />
      {features.footer && <rect fill={c} height={4} opacity={0.6} rx={1} width={28} x={4} y={22} />}
    </svg>
  )
}

// Override indicator dot
function OverrideDot() {
  return (
    <span
      style={{
        background: editorTheme.primary,
        borderRadius: '50%',
        display: 'inline-block',
        flexShrink: 0,
        height: 5,
        width: 5,
      }}
      title="Overridden for this layout"
    />
  )
}

type Tab = 'export' | 'frame' | 'tokens'

type MasterEditorPanelProps = {
  globalFrame: FrameConfig
  globalTokens: SlideTokens
  layoutConfig?: LayoutConfig
  layoutId: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  layouts: LayoutDefinition<any>[]
  masterConfig: MasterConfig
  onApplyToAll: () => void
  onGlobalFrameChange: (frame: FrameConfig) => void
  onLayoutIdChange: (id: string) => void
  onLayoutOverrideChange: (config: LayoutConfig) => void
  onSave?: () => Promise<void>
  resolvedFrame: FrameConfig
  resolvedTokens: SlideTokens
}

export function MasterEditorPanel({
  globalTokens,
  globalFrame,
  layoutConfig,
  layoutId,
  layouts,
  masterConfig,
  onApplyToAll,
  onGlobalFrameChange,
  onLayoutIdChange,
  onLayoutOverrideChange,
  onSave,
  resolvedFrame,
  resolvedTokens,
}: MasterEditorPanelProps) {
  const [tab, setTab] = useState<Tab>('frame')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState<'all' | 'layout' | false>(false)
  const [showSaveMenu, setShowSaveMenu] = useState(false)

  const currentLayout = layouts.find((l) => l.id === layoutId)
  const features = currentLayout?.features ?? { footer: true, header: true, narrationBar: true }

  // --- Override helpers ---
  const overrides = layoutConfig?.tokenOverrides ?? {}

  const getOverrideValue = (path: string[]): unknown => {
    let current: unknown = overrides
    for (const key of path) {
      if (!current || typeof current !== 'object') return undefined
      current = (current as Record<string, unknown>)[key]
    }
    return current
  }

  const hasOverride = (path: string[]): boolean => getOverrideValue(path) !== undefined

  const updateOverrideToken = (path: string[], value: number | string) => {
    const newOverrides = JSON.parse(JSON.stringify(overrides)) as Record<string, unknown>
    let current = newOverrides
    for (let i = 0; i < path.length - 1; i++) {
      if (!current[path[i]] || typeof current[path[i]] !== 'object') {
        current[path[i]] = {}
      }
      current = current[path[i]] as Record<string, unknown>
    }
    current[path[path.length - 1]] = value
    onLayoutOverrideChange({ ...layoutConfig, tokenOverrides: newOverrides as DeepPartial<SlideTokens> })
  }

  const clearOverrideToken = (path: string[]) => {
    const newOverrides = JSON.parse(JSON.stringify(overrides)) as Record<string, unknown>
    let current = newOverrides
    for (let i = 0; i < path.length - 1; i++) {
      if (!current[path[i]]) return
      current = current[path[i]] as Record<string, unknown>
    }
    delete current[path[path.length - 1]]
    onLayoutOverrideChange({ ...layoutConfig, tokenOverrides: newOverrides as DeepPartial<SlideTokens> })
  }

  // Editing always updates the override (diff from global)
  const editToken = (path: string[], value: number | string) => {
    // Check if value matches global — if so, clear override
    let globalVal: unknown = globalTokens
    for (const key of path) {
      if (!globalVal || typeof globalVal !== 'object') break
      globalVal = (globalVal as Record<string, unknown>)[key]
    }
    if (globalVal === value) {
      clearOverrideToken(path)
    } else {
      updateOverrideToken(path, value)
    }
  }

  // --- Save ---
  const handleSave = async () => {
    if (!onSave || saving) return
    setSaving(true)
    try {
      await onSave()
      setSaved('layout')
      setTimeout(() => setSaved(false), 1500)
    } finally {
      setSaving(false)
      setShowSaveMenu(false)
    }
  }

  const handleApplyToAll = async () => {
    onApplyToAll()
    if (!onSave || saving) return
    setSaving(true)
    try {
      // Small delay to let state propagate
      await new Promise((r) => setTimeout(r, 50))
      await onSave()
      setSaved('all')
      setTimeout(() => setSaved(false), 1500)
    } finally {
      setSaving(false)
      setShowSaveMenu(false)
    }
  }

  const tabStyle = (t: Tab) => ({
    background: tab === t ? editorTheme.surface : 'transparent',
    border: 'none',
    borderBottom: tab === t ? `2px solid ${editorTheme.primary}` : '2px solid transparent',
    color: tab === t ? editorTheme.textPrimary : editorTheme.textSecondary,
    cursor: 'pointer' as const,
    flex: 1,
    fontSize: 11,
    fontWeight: 600,
    padding: '8px 0',
  })

  // --- Render: Frame editor ---
  const renderFrameEditor = () => {
    const frame = globalFrame
    const onFrameChange = onGlobalFrameChange
    return (
      <>
        {features.header && (
          <AccordionSection title="Header">
            <SegmentButton label="Align" onChange={(v) => onFrameChange({ ...frame, header: { ...frame.header, align: v as 'center' | 'left' } })} options={[{ label: 'Center', value: 'center' }, { label: 'Left', value: 'left' }]} value={frame.header?.align ?? 'center'} />
            <ToggleRow checked={frame.header?.borderBottom !== false} label="Border" onChange={(on) => onFrameChange({ ...frame, header: { ...frame.header, borderBottom: on } })} />
            <ToggleRow checked={!!frame.header?.tag} label="Tag" onChange={(on) => onFrameChange({ ...frame, header: { ...frame.header, tag: on ? { text: frame.header?.tag?.text || 'INTRO', variant: 'badge' } : undefined } })}>
              <TextInput label="Text" onChange={(v) => onFrameChange({ ...frame, header: { ...frame.header, tag: { ...frame.header!.tag!, text: v } } })} value={frame.header?.tag?.text ?? ''} />
              <SegmentButton label="Style" onChange={(v) => onFrameChange({ ...frame, header: { ...frame.header, tag: { ...frame.header!.tag!, variant: v as 'badge' | 'text' } } })} options={[{ label: 'Badge', value: 'badge' }, { label: 'Text', value: 'text' }]} value={frame.header?.tag?.variant ?? 'badge'} />
            </ToggleRow>
            <ToggleRow checked={!!frame.header?.title} label="Title" onChange={(on) => onFrameChange({ ...frame, header: { ...frame.header, title: on ? { text: frame.header?.title?.text || '슬라이드 제목' } : undefined } })}>
              <TextInput label="Text" onChange={(v) => onFrameChange({ ...frame, header: { ...frame.header, title: { ...frame.header!.title!, text: v } } })} value={frame.header?.title?.text ?? ''} />
            </ToggleRow>
            <ToggleRow checked={!!frame.header?.subtitle} label="Subtitle" onChange={(on) => onFrameChange({ ...frame, header: { ...frame.header, subtitle: on ? { text: frame.header?.subtitle?.text || '부제목' } : undefined } })}>
              <TextInput label="Text" onChange={(v) => onFrameChange({ ...frame, header: { ...frame.header, subtitle: { ...frame.header!.subtitle!, text: v } } })} value={frame.header?.subtitle?.text ?? ''} />
            </ToggleRow>
          </AccordionSection>
        )}
        {features.footer && (
          <AccordionSection title="Footer">
            <SegmentButton label="Align" onChange={(v) => onFrameChange({ ...frame, footer: { ...frame.footer, align: v as 'center' | 'left' } })} options={[{ label: 'Between', value: 'left' }, { label: 'Center', value: 'center' }]} value={frame.footer?.align ?? 'left'} />
            <ToggleRow checked={frame.footer?.borderTop !== false} label="Border" onChange={(on) => onFrameChange({ ...frame, footer: { ...frame.footer, borderTop: on } })} />
            <ToggleRow checked={!!frame.footer?.left} label="Left" onChange={(on) => onFrameChange({ ...frame, footer: { ...frame.footer, left: on ? { text: frame.footer?.left?.text || 'Footer Left' } : undefined } })}>
              <TextInput label="Text" onChange={(v) => onFrameChange({ ...frame, footer: { ...frame.footer, left: { ...frame.footer!.left!, text: v } } })} value={frame.footer?.left?.text ?? ''} />
            </ToggleRow>
            <ToggleRow checked={!!frame.footer?.right} label="Right" onChange={(on) => onFrameChange({ ...frame, footer: { ...frame.footer, right: on ? { text: frame.footer?.right?.text || 'Footer Right' } : undefined } })}>
              <TextInput label="Text" onChange={(v) => onFrameChange({ ...frame, footer: { ...frame.footer, right: { ...frame.footer!.right!, text: v } } })} value={frame.footer?.right?.text ?? ''} />
            </ToggleRow>
          </AccordionSection>
        )}
        {features.narrationBar && (
          <AccordionSection title="Narration Bar">
            <TextInput label="Text" onChange={(v) => onFrameChange({ ...frame, narrationBar: v ? { text: v } : undefined })} placeholder="비우면 숨김" value={frame.narrationBar?.text ?? ''} />
          </AccordionSection>
        )}
      </>
    )
  }

  // --- Render: Tokens (resolved values, edit → override) ---
  const renderTokens = () => (
    <>
      <AccordionSection title="Colors">
        {(Object.entries(resolvedTokens.colors) as Array<[keyof SlideTokens['colors'], string]>).map(([key, value]) => (
          <div key={key} style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
            {hasOverride(['colors', key]) && <OverrideDot />}
            <div style={{ flex: 1 }}>
              <ColorInput label={key} onChange={(v) => editToken(['colors', key], v)} value={value} />
            </div>
            {hasOverride(['colors', key]) && (
              <button onClick={() => clearOverrideToken(['colors', key])} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9 }} type="button">x</button>
            )}
          </div>
        ))}
      </AccordionSection>

      <AccordionSection defaultOpen={false} title="Typography">
        {(Object.keys(resolvedTokens.typography) as Array<keyof SlideTokens['typography']>).map((role) => {
          const t = resolvedTokens.typography[role]
          const hasAny = hasOverride(['typography', role, 'fontSize']) || hasOverride(['typography', role, 'fontWeight']) || hasOverride(['typography', role, 'lineHeight'])
          return (
            <div key={role} style={{ display: 'grid', gap: 3 }}>
              <div style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
                {hasAny && <OverrideDot />}
                <span style={{ color: hasAny ? editorTheme.primary : editorTheme.textSecondary, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{role}</span>
                {hasAny && (
                  <button onClick={() => { clearOverrideToken(['typography', role, 'fontSize']); clearOverrideToken(['typography', role, 'fontWeight']); clearOverrideToken(['typography', role, 'lineHeight']) }} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9, marginLeft: 'auto' }} type="button">Reset</button>
                )}
              </div>
              <NumberInput label="Size" max={120} min={8} onChange={(v) => editToken(['typography', role, 'fontSize'], v)} value={t.fontSize} />
              <NumberInput label="Weight" max={900} min={100} onChange={(v) => editToken(['typography', role, 'fontWeight'], v)} step={100} suffix="" value={t.fontWeight} />
              <NumberInput label="Height" max={3} min={0.8} onChange={(v) => editToken(['typography', role, 'lineHeight'], v)} step={0.05} suffix="" value={t.lineHeight} />
            </div>
          )
        })}
      </AccordionSection>

      <AccordionSection defaultOpen={false} title="Spacing">
        {(Object.entries(resolvedTokens.spacing) as Array<[keyof SlideTokens['spacing'], number]>).map(([key, value]) => (
          <div key={key} style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
            {hasOverride(['spacing', key]) && <OverrideDot />}
            <div style={{ flex: 1 }}>
              <NumberInput label={key} max={300} onChange={(v) => editToken(['spacing', key], v)} value={value} />
            </div>
            {hasOverride(['spacing', key]) && (
              <button onClick={() => clearOverrideToken(['spacing', key])} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9 }} type="button">x</button>
            )}
          </div>
        ))}
      </AccordionSection>

      <AccordionSection defaultOpen={false} title="Radius">
        {(Object.entries(resolvedTokens.radius) as Array<[keyof SlideTokens['radius'], number]>).map(([key, value]) => (
          <div key={key} style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
            {hasOverride(['radius', key]) && <OverrideDot />}
            <div style={{ flex: 1 }}>
              <NumberInput label={key} max={60} onChange={(v) => editToken(['radius', key], v)} value={value} />
            </div>
            {hasOverride(['radius', key]) && (
              <button onClick={() => clearOverrideToken(['radius', key])} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9 }} type="button">x</button>
            )}
          </div>
        ))}
      </AccordionSection>
    </>
  )

  return (
    <aside
      style={{
        background: editorTheme.background,
        borderLeft: `1px solid ${editorTheme.border}`,
        display: 'grid',
        gridTemplateRows: 'auto auto auto minmax(0, 1fr)',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {/* Header: Save/Export */}
      <div
        style={{
          alignItems: 'center',
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          padding: '6px 12px',
        }}
      >
        <span style={{ color: editorTheme.textSecondary, fontSize: 10, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>Editor</span>
        <div style={{ display: 'flex', gap: 2, position: 'relative' }}>
          {/* Save button with dropdown */}
          <button
            disabled={saving}
            onClick={() => setShowSaveMenu((v) => !v)}
            style={{
              alignItems: 'center',
              background: saved ? '#2d8a4e' : 'transparent',
              border: 'none',
              borderRadius: 4,
              color: saved ? '#fff' : editorTheme.textSecondary,
              cursor: saving ? 'wait' : 'pointer',
              display: 'flex',
              gap: 2,
              opacity: saving ? 0.5 : 1,
              padding: 4,
            }}
            title="Save"
            type="button"
          >
            <SaveIcon />
            <span style={{ fontSize: 8 }}>▼</span>
          </button>

          {/* Save dropdown menu */}
          {showSaveMenu && (
            <div
              style={{
                background: editorTheme.surface,
                border: `1px solid ${editorTheme.border}`,
                borderRadius: 6,
                boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                display: 'grid',
                gap: 1,
                padding: 4,
                position: 'absolute',
                right: 0,
                top: '100%',
                width: 160,
                zIndex: 10,
              }}
            >
              <button
                onClick={handleSave}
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
                Save
                <span style={{ color: editorTheme.textSecondary, display: 'block', fontSize: 9 }}>
                  Keep layout overrides
                </span>
              </button>
              <button
                onClick={handleApplyToAll}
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
                Apply to All
                <span style={{ color: editorTheme.textSecondary, display: 'block', fontSize: 9 }}>
                  Set as global, clear overrides
                </span>
              </button>
            </div>
          )}

          <button onClick={() => setTab(tab === 'export' ? 'frame' : 'export')} style={{ alignItems: 'center', background: tab === 'export' ? editorTheme.primary : 'transparent', border: 'none', borderRadius: 4, color: tab === 'export' ? '#fff' : editorTheme.textSecondary, cursor: 'pointer', display: 'flex', padding: 4 }} title="Export" type="button">
            <ExportIcon />
          </button>
        </div>
      </div>

      {/* Layout selector: visual cards */}
      <div
        style={{
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'flex',
          gap: 6,
          overflowX: 'auto',
          padding: '8px 12px',
        }}
      >
        {layouts.map((l) => (
          <button
            key={l.id}
            onClick={() => onLayoutIdChange(l.id)}
            style={{
              background: layoutId === l.id ? editorTheme.surface : 'transparent',
              border: layoutId === l.id ? `1.5px solid ${editorTheme.primary}` : `1px solid ${editorTheme.border}`,
              borderRadius: 6,
              color: layoutId === l.id ? editorTheme.textPrimary : editorTheme.textSecondary,
              cursor: 'pointer',
              display: 'grid',
              flexShrink: 0,
              fontSize: 9,
              fontWeight: 600,
              gap: 4,
              justifyItems: 'center',
              padding: '6px 8px',
              width: 56,
            }}
            title={l.label}
            type="button"
          >
            <LayoutIcon features={l.features} selected={layoutId === l.id} />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', textAlign: 'center', whiteSpace: 'nowrap', width: '100%' }}>
              {l.label.split('/')[0].trim().split(' ')[0]}
            </span>
          </button>
        ))}
      </div>

      {/* Tabs: Frame / Tokens */}
      <div
        style={{
          borderBottom: `1px solid ${editorTheme.border}`,
          display: tab === 'export' ? 'none' : 'flex',
        }}
      >
        <button onClick={() => setTab('frame')} style={tabStyle('frame')} type="button">Frame</button>
        <button onClick={() => setTab('tokens')} style={tabStyle('tokens')} type="button">Tokens</button>
      </div>

      {/* Content */}
      <div style={{ overflowY: 'auto', padding: '0 12px 12px' }}>
        {tab === 'export' && (
          <div style={{ paddingTop: 8 }}>
            <CssExportBlock compact frame={resolvedFrame} masterConfig={masterConfig} tokens={resolvedTokens} />
          </div>
        )}
        {tab === 'frame' && renderFrameEditor()}
        {tab === 'tokens' && renderTokens()}
      </div>
    </aside>
  )
}
