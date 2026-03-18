import { useState } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { DeepPartial } from '@/features/design-token/model/deep-merge'
import type { LayoutDefinition } from '@/features/layout-registry/model/types'
import type { FrameConfig, LayoutConfig } from '@/features/slide-master/model/types'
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

type Tab = 'export' | 'frame' | 'tokens'
type Scope = 'global' | 'override'

type MasterEditorPanelProps = {
  globalFrame: FrameConfig
  globalTokens: SlideTokens
  layoutConfig?: LayoutConfig
  layoutId: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  layouts: LayoutDefinition<any>[]
  onGlobalFrameChange: (frame: FrameConfig) => void
  onGlobalTokensChange: (tokens: SlideTokens) => void
  onLayoutIdChange: (id: string) => void
  onLayoutOverrideChange: (config: LayoutConfig) => void
  onSave?: () => Promise<void>
  resolvedFrame: FrameConfig
  resolvedTokens: SlideTokens
}

export function MasterEditorPanel({
  globalFrame,
  globalTokens,
  layoutConfig,
  layoutId,
  layouts,
  onGlobalFrameChange,
  onGlobalTokensChange,
  onLayoutIdChange,
  onLayoutOverrideChange,
  onSave,
  resolvedFrame,
  resolvedTokens,
}: MasterEditorPanelProps) {
  const [tab, setTab] = useState<Tab>('frame')
  const [scope, setScope] = useState<Scope>('global')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const currentLayout = layouts.find((l) => l.id === layoutId)
  const features = currentLayout?.features ?? { footer: true, header: true, narrationBar: true }

  const handleSave = async () => {
    if (!onSave || saving) return
    setSaving(true)
    try {
      await onSave()
      setSaved(true)
      setTimeout(() => setSaved(false), 1500)
    } finally {
      setSaving(false)
    }
  }

  // --- Global editing helpers ---
  const updateGlobalColor = (key: keyof SlideTokens['colors'], value: string) => {
    onGlobalTokensChange({ ...globalTokens, colors: { ...globalTokens.colors, [key]: value } })
  }
  const updateGlobalSpacing = (key: keyof SlideTokens['spacing'], value: number) => {
    onGlobalTokensChange({ ...globalTokens, spacing: { ...globalTokens.spacing, [key]: value } })
  }
  const updateGlobalRadius = (key: keyof SlideTokens['radius'], value: number) => {
    onGlobalTokensChange({ ...globalTokens, radius: { ...globalTokens.radius, [key]: value } })
  }
  const updateGlobalTypography = (role: keyof SlideTokens['typography'], key: string, value: number | string) => {
    onGlobalTokensChange({
      ...globalTokens,
      typography: { ...globalTokens.typography, [role]: { ...globalTokens.typography[role], [key]: value } },
    })
  }

  // --- Override editing helpers ---
  const overrides = layoutConfig?.tokenOverrides ?? {}
  const updateOverrideToken = (path: string[], value: number | string) => {
    const newOverrides = JSON.parse(JSON.stringify(overrides)) as Record<string, unknown>
    let current = newOverrides as Record<string, unknown>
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
    let current = newOverrides as Record<string, unknown>
    for (let i = 0; i < path.length - 1; i++) {
      if (!current[path[i]]) return
      current = current[path[i]] as Record<string, unknown>
    }
    delete current[path[path.length - 1]]
    onLayoutOverrideChange({ ...layoutConfig, tokenOverrides: newOverrides as DeepPartial<SlideTokens> })
  }
  const getOverrideValue = (path: string[]): unknown => {
    let current: unknown = overrides
    for (const key of path) {
      if (!current || typeof current !== 'object') return undefined
      current = (current as Record<string, unknown>)[key]
    }
    return current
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

  const scopeStyle = (s: Scope) => ({
    background: scope === s ? editorTheme.hover : 'transparent',
    border: 'none',
    borderRadius: 4,
    color: scope === s ? editorTheme.textPrimary : editorTheme.textSecondary,
    cursor: 'pointer' as const,
    fontSize: 10,
    fontWeight: 600,
    padding: '3px 8px',
  })

  // Frame editor (used for global scope)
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

  // Token editor for global scope
  const renderGlobalTokens = () => (
    <>
      <AccordionSection title="Colors">
        {(Object.entries(globalTokens.colors) as Array<[keyof SlideTokens['colors'], string]>).map(([key, value]) => (
          <ColorInput key={key} label={key} onChange={(v) => updateGlobalColor(key, v)} value={value} />
        ))}
      </AccordionSection>
      <AccordionSection defaultOpen={false} title="Typography">
        {(Object.keys(globalTokens.typography) as Array<keyof SlideTokens['typography']>).map((role) => {
          const t = globalTokens.typography[role]
          return (
            <div key={role} style={{ display: 'grid', gap: 3 }}>
              <span style={{ color: editorTheme.primary, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{role}</span>
              <NumberInput label="Size" max={120} min={8} onChange={(v) => updateGlobalTypography(role, 'fontSize', v)} value={t.fontSize} />
              <NumberInput label="Weight" max={900} min={100} onChange={(v) => updateGlobalTypography(role, 'fontWeight', v)} step={100} suffix="" value={t.fontWeight} />
              <NumberInput label="Height" max={3} min={0.8} onChange={(v) => updateGlobalTypography(role, 'lineHeight', v)} step={0.05} suffix="" value={t.lineHeight} />
            </div>
          )
        })}
      </AccordionSection>
      <AccordionSection defaultOpen={false} title="Spacing">
        {(Object.entries(globalTokens.spacing) as Array<[keyof SlideTokens['spacing'], number]>).map(([key, value]) => (
          <NumberInput key={key} label={key} max={300} onChange={(v) => updateGlobalSpacing(key, v)} value={value} />
        ))}
      </AccordionSection>
      <AccordionSection defaultOpen={false} title="Radius">
        {(Object.entries(globalTokens.radius) as Array<[keyof SlideTokens['radius'], number]>).map(([key, value]) => (
          <NumberInput key={key} label={key} max={60} onChange={(v) => updateGlobalRadius(key, v)} value={value} />
        ))}
      </AccordionSection>
    </>
  )

  // Token override editor for layout scope
  const renderOverrideTokens = () => (
    <>
      <AccordionSection title="Typography Overrides">
        {(Object.keys(resolvedTokens.typography) as Array<keyof SlideTokens['typography']>).map((role) => {
          const resolved = resolvedTokens.typography[role]
          const overrideSize = getOverrideValue(['typography', role, 'fontSize']) as number | undefined
          const overrideWeight = getOverrideValue(['typography', role, 'fontWeight']) as number | undefined
          return (
            <div key={role} style={{ display: 'grid', gap: 3 }}>
              <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: overrideSize !== undefined || overrideWeight !== undefined ? editorTheme.primary : editorTheme.textSecondary, fontSize: 10, fontWeight: 700, textTransform: 'uppercase' }}>{role}</span>
                {(overrideSize !== undefined || overrideWeight !== undefined) && (
                  <button
                    onClick={() => { clearOverrideToken(['typography', role, 'fontSize']); clearOverrideToken(['typography', role, 'fontWeight']); clearOverrideToken(['typography', role, 'lineHeight']) }}
                    style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9 }}
                    type="button"
                  >
                    Reset
                  </button>
                )}
              </div>
              <NumberInput label="Size" max={120} min={8} onChange={(v) => updateOverrideToken(['typography', role, 'fontSize'], v)} value={overrideSize ?? resolved.fontSize} />
              <NumberInput label="Weight" max={900} min={100} onChange={(v) => updateOverrideToken(['typography', role, 'fontWeight'], v)} step={100} suffix="" value={overrideWeight ?? resolved.fontWeight} />
            </div>
          )
        })}
      </AccordionSection>
      <AccordionSection defaultOpen={false} title="Spacing Overrides">
        {(Object.entries(resolvedTokens.spacing) as Array<[keyof SlideTokens['spacing'], number]>).map(([key, value]) => {
          const overrideVal = getOverrideValue(['spacing', key]) as number | undefined
          return (
            <div key={key} style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
              <div style={{ flex: 1 }}>
                <NumberInput label={key} max={300} onChange={(v) => updateOverrideToken(['spacing', key], v)} value={overrideVal ?? value} />
              </div>
              {overrideVal !== undefined && (
                <button onClick={() => clearOverrideToken(['spacing', key])} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9 }} type="button">
                  x
                </button>
              )}
            </div>
          )
        })}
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
      {/* Header: Layout selector + Save/Export */}
      <div
        style={{
          alignItems: 'center',
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'flex',
          gap: 6,
          padding: '6px 12px',
        }}
      >
        <select
          onChange={(e) => onLayoutIdChange(e.target.value)}
          style={{
            background: editorTheme.inputBackground,
            border: `1px solid ${editorTheme.border}`,
            borderRadius: 4,
            color: editorTheme.textPrimary,
            flex: 1,
            fontSize: 11,
            height: 26,
            padding: '0 4px',
          }}
          value={layoutId}
        >
          {layouts.map((l) => (
            <option key={l.id} value={l.id}>{l.label}</option>
          ))}
        </select>
        <div style={{ display: 'flex', gap: 2 }}>
          <button disabled={saving} onClick={handleSave} style={{ alignItems: 'center', background: saved ? '#2d8a4e' : 'transparent', border: 'none', borderRadius: 4, color: saved ? '#fff' : editorTheme.textSecondary, cursor: saving ? 'wait' : 'pointer', display: 'flex', opacity: saving ? 0.5 : 1, padding: 4 }} title={saved ? 'Saved!' : 'Save'} type="button">
            <SaveIcon />
          </button>
          <button onClick={() => setTab(tab === 'export' ? 'frame' : 'export')} style={{ alignItems: 'center', background: tab === 'export' ? editorTheme.primary : 'transparent', border: 'none', borderRadius: 4, color: tab === 'export' ? '#fff' : editorTheme.textSecondary, cursor: 'pointer', display: 'flex', padding: 4 }} title="Export" type="button">
            <ExportIcon />
          </button>
        </div>
      </div>

      {/* Scope: Global / Override */}
      <div
        style={{
          borderBottom: `1px solid ${editorTheme.border}`,
          display: tab === 'export' ? 'none' : 'flex',
          gap: 4,
          padding: '4px 12px',
        }}
      >
        <button onClick={() => setScope('global')} style={scopeStyle('global')} type="button">Global</button>
        <button onClick={() => setScope('override')} style={scopeStyle('override')} type="button">
          {currentLayout?.label ?? 'Layout'}
        </button>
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
            <CssExportBlock compact frame={resolvedFrame} tokens={resolvedTokens} />
          </div>
        )}

        {tab === 'frame' && scope === 'global' && renderFrameEditor()}

        {tab === 'frame' && scope === 'override' && (
          <div style={{ color: editorTheme.textSecondary, fontSize: 11, padding: '12px 0' }}>
            Frame overrides per layout are not yet supported. Use Global scope to edit frames.
          </div>
        )}

        {tab === 'tokens' && scope === 'global' && renderGlobalTokens()}

        {tab === 'tokens' && scope === 'override' && renderOverrideTokens()}
      </div>
    </aside>
  )
}
