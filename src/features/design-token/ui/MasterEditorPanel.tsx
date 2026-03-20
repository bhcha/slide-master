import { useState } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import { deepMerge, type DeepPartial } from '@/features/design-token/model/deep-merge'
import { INPUT_CONSTRAINTS } from '@/features/design-token/model/input-constraints'
import type { LayoutDefinition } from '@/features/layout-registry/model/types'
import type { DeepNullablePartial, FrameConfig, LayoutConfig } from '@/features/slide-master/model/types'
import { UI_TIMING } from './ui-constants'
import { AccordionSection } from './AccordionSection'
import { editorTheme } from './editor-theme'
import { ColorInput } from './editors/ColorInput'
import { NumberInput } from './editors/NumberInput'
import { SegmentButton } from './editors/SegmentButton'
import { TextInput } from './editors/TextInput'
import { ToggleRow } from './editors/ToggleRow'
import { SaveStatusBadge } from './SaveStatusBadge'

function SaveIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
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

function cloneObject<T>(value: T): T {
  return structuredClone(value)
}

function getPathValue(source: unknown, path: string[]): unknown {
  let current = source
  for (const key of path) {
    if (!current || typeof current !== 'object') return undefined
    current = (current as Record<string, unknown>)[key]
  }
  return current
}

function setPathValue(target: Record<string, unknown>, path: string[], value: unknown) {
  let current = target
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i]
    if (!current[key] || typeof current[key] !== 'object') {
      current[key] = {}
    }
    current = current[key] as Record<string, unknown>
  }
  current[path[path.length - 1]] = value
}

function deletePathValue(target: Record<string, unknown>, path: string[]) {
  let current = target
  for (let i = 0; i < path.length - 1; i++) {
    const next = current[path[i]]
    if (!next || typeof next !== 'object') return
    current = next as Record<string, unknown>
  }
  delete current[path[path.length - 1]]
}

function pruneEmptyObjects(value: unknown): unknown {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value

  const result: Record<string, unknown> = {}
  for (const [key, child] of Object.entries(value)) {
    if (child === undefined) continue
    const next = pruneEmptyObjects(child)
    if (next === undefined) continue
    if (typeof next === 'object' && next !== null && !Array.isArray(next) && Object.keys(next).length === 0) {
      continue
    }
    result[key] = next
  }

  return Object.keys(result).length > 0 ? result : undefined
}

function valuesEqual(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right)
}

type Tab = 'frame' | 'tokens'

type MasterEditorPanelProps = {
  globalFrame: FrameConfig
  globalTokens: SlideTokens
  layoutConfig?: LayoutConfig
  layoutId: string
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  layouts: LayoutDefinition<any>[]
  onApplyToAll: () => Promise<void> | void
  onLayoutIdChange: (id: string) => void
  onLayoutOverrideChange: (config: LayoutConfig) => void
  onSave?: () => Promise<void>
  saveError?: string | null
  resolvedFrame: FrameConfig
  resolvedTokens: SlideTokens
}

export function MasterEditorPanel({
  globalTokens,
  globalFrame,
  layoutConfig,
  layoutId,
  layouts,
  onApplyToAll,
  onLayoutIdChange,
  onLayoutOverrideChange,
  onSave,
  saveError,
  resolvedFrame,
  resolvedTokens,
}: MasterEditorPanelProps) {
  const [tab, setTab] = useState<Tab>('frame')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState<'all' | 'layout' | false>(false)
  const [showSaveMenu, setShowSaveMenu] = useState(false)

  const currentLayout = layouts.find((l) => l.id === layoutId)
  const features = currentLayout?.features ?? { footer: true, header: true, narrationBar: true }
  const tokenBase = currentLayout?.defaultTokenOverrides
    ? deepMerge(globalTokens, currentLayout.defaultTokenOverrides)
    : globalTokens
  const frameBase = currentLayout?.defaultFrameOverrides
    ? deepMerge(
      globalFrame as Record<string, unknown>,
      currentLayout.defaultFrameOverrides as DeepPartial<Record<string, unknown>>
    ) as FrameConfig
    : globalFrame

  // --- Override helpers ---
  const tokenOverrides = layoutConfig?.tokenOverrides ?? {}
  const frameOverrides = layoutConfig?.frameOverrides ?? {}

  const getTokenOverrideValue = (path: string[]): unknown => getPathValue(tokenOverrides, path)
  const getFrameOverrideValue = (path: string[]): unknown => getPathValue(frameOverrides, path)

  const hasTokenOverride = (path: string[]): boolean => getTokenOverrideValue(path) !== undefined
  const hasFrameOverride = (path: string[]): boolean => getFrameOverrideValue(path) !== undefined

  const updateOverrideToken = (path: string[], value: number | string) => {
    const newOverrides = cloneObject(tokenOverrides) as Record<string, unknown>
    setPathValue(newOverrides, path, value)
    onLayoutOverrideChange({ ...layoutConfig, tokenOverrides: newOverrides as DeepPartial<SlideTokens> })
  }

  const clearOverrideToken = (path: string[]) => {
    const newOverrides = cloneObject(tokenOverrides) as Record<string, unknown>
    deletePathValue(newOverrides, path)
    onLayoutOverrideChange({
      ...layoutConfig,
      tokenOverrides: pruneEmptyObjects(newOverrides) as DeepPartial<SlideTokens> | undefined,
    })
  }

  const updateOverrideFrame = (path: string[], value: unknown) => {
    const newOverrides = cloneObject(frameOverrides) as Record<string, unknown>
    setPathValue(newOverrides, path, value)
    onLayoutOverrideChange({
      ...layoutConfig,
      frameOverrides: newOverrides as DeepNullablePartial<FrameConfig>,
    })
  }

  const clearOverrideFrame = (path: string[]) => {
    const newOverrides = cloneObject(frameOverrides) as Record<string, unknown>
    deletePathValue(newOverrides, path)
    onLayoutOverrideChange({
      ...layoutConfig,
      frameOverrides: pruneEmptyObjects(newOverrides) as DeepNullablePartial<FrameConfig> | undefined,
    })
  }

  // Editing always updates the override (diff from global)
  const editToken = (path: string[], value: number | string) => {
    const baseValue = getPathValue(tokenBase, path)
    if (valuesEqual(baseValue, value)) {
      clearOverrideToken(path)
    } else {
      updateOverrideToken(path, value)
    }
  }

  const editFrame = (path: string[], value: unknown) => {
    const baseValue = getPathValue(frameBase, path)
    if (valuesEqual(baseValue, value)) {
      clearOverrideFrame(path)
      return
    }

    if (value === undefined && baseValue !== undefined) {
      updateOverrideFrame(path, null)
      return
    }

    if (value === undefined) {
      clearOverrideFrame(path)
      return
    }

    updateOverrideFrame(path, value)
  }

  // --- Save ---
  const handleSave = async () => {
    if (!onSave || saving) return
    setSaving(true)
    try {
      await onSave()
      setSaved('layout')
      setTimeout(() => setSaved(false), UI_TIMING.TRANSIENT_BADGE_MS)
    } catch {
      setSaved(false)
    } finally {
      setSaving(false)
      setShowSaveMenu(false)
    }
  }

  const handleApplyToAll = async () => {
    if (saving) return
    setSaving(true)
    try {
      await onApplyToAll()
      setSaved('all')
      setTimeout(() => setSaved(false), UI_TIMING.TRANSIENT_BADGE_MS)
    } catch {
      setSaved(false)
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
  const vRow = (label: string, checked: boolean, onChange: (on: boolean) => void, indent = 0) => (
    <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between', paddingLeft: indent, padding: '3px 0 3px ' + indent + 'px' }}>
      <span style={{ color: editorTheme.labelColor, fontSize: 11 }}>{label}</span>
      <ToggleRow checked={checked} label="" onChange={onChange} />
    </div>
  )

  const sectionLabel = (text: string) => (
    <span style={{ color: editorTheme.textSecondary, display: 'block', fontSize: 10, fontWeight: 600, marginTop: 6 }}>{text}</span>
  )

  const renderFrameEditor = () => {
    const frame = resolvedFrame
    return (
      <>
        {features.header && (
          <AccordionSection title="Header">
            <SegmentButton label="Align" onChange={(v) => editFrame(['header', 'align'], v as 'center' | 'left')} options={[{ label: 'Center', value: 'center' }, { label: 'Left', value: 'left' }]} value={frame.header?.align ?? 'center'} />
            {sectionLabel('Visibility')}
            {features.headerBorder !== false && vRow('Border', frame.header?.borderBottom !== false, (on) => editFrame(['header', 'borderBottom'], on))}
            {vRow('Tag', !!frame.header?.tag, (on) => editFrame(['header', 'tag'], on ? { text: '', variant: frame.header?.tag?.variant ?? 'badge' } : undefined))}
            {frame.header?.tag && (
              <div style={{ paddingLeft: 16 }}>
                <SegmentButton label="Style" onChange={(v) => editFrame(['header', 'tag', 'variant'], v as 'badge' | 'text')} options={[{ label: 'Badge', value: 'badge' }, { label: 'Text', value: 'text' }]} value={frame.header?.tag?.variant ?? 'badge'} />
              </div>
            )}
            {vRow('Title', !!frame.header?.title, (on) => editFrame(['header', 'title'], on ? { text: '' } : undefined))}
            {vRow('Subtitle', !!frame.header?.subtitle, (on) => editFrame(['header', 'subtitle'], on ? { text: '' } : undefined))}
          </AccordionSection>
        )}
        {features.footer && (
          <AccordionSection title="Footer">
            <SegmentButton label="Align" onChange={(v) => editFrame(['footer', 'align'], v as 'center' | 'left')} options={[{ label: 'Between', value: 'left' }, { label: 'Center', value: 'center' }]} value={frame.footer?.align ?? 'left'} />
            {sectionLabel('Visibility')}
            {vRow('Border', frame.footer?.borderTop !== false, (on) => editFrame(['footer', 'borderTop'], on))}
            {vRow('Left', !!frame.footer?.left, (on) => editFrame(['footer', 'left'], on ? { text: '' } : undefined))}
            {vRow('Right', !!frame.footer?.right, (on) => editFrame(['footer', 'right'], on ? { text: '' } : undefined))}
          </AccordionSection>
        )}
        {features.narrationBar && (
          <AccordionSection title="Narration Bar">
            {sectionLabel('Visibility')}
            {vRow('Narration Bar', !!frame.narrationBar, (on) => editFrame(['narrationBar'], on ? { text: '' } : undefined))}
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
            {hasTokenOverride(['colors', key]) && <OverrideDot />}
            <div style={{ flex: 1 }}>
              <ColorInput label={key} onChange={(v) => editToken(['colors', key], v)} value={value} />
            </div>
            {hasTokenOverride(['colors', key]) && (
              <button onClick={() => clearOverrideToken(['colors', key])} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9 }} type="button">x</button>
            )}
          </div>
        ))}
      </AccordionSection>

      <AccordionSection defaultOpen={false} title="Typography">
        {(Object.keys(resolvedTokens.typography) as Array<keyof SlideTokens['typography']>).map((role) => {
          const t = resolvedTokens.typography[role]
          const hasAny = hasTokenOverride(['typography', role, 'fontSize']) || hasTokenOverride(['typography', role, 'fontWeight']) || hasTokenOverride(['typography', role, 'lineHeight'])
          const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
          return (
            <div key={role} style={{ display: 'grid', gap: 3 }}>
              <div style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
                {hasAny && <OverrideDot />}
                <span style={{ color: hasAny ? editorTheme.primary : editorTheme.textSecondary, fontSize: 10, fontWeight: 600 }}>{capitalize(role)}</span>
                {hasAny && (
                  <button onClick={() => { clearOverrideToken(['typography', role, 'fontSize']); clearOverrideToken(['typography', role, 'fontWeight']); clearOverrideToken(['typography', role, 'lineHeight']) }} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9, marginLeft: 'auto' }} type="button">Reset</button>
                )}
              </div>
              <NumberInput label="Size" max={INPUT_CONSTRAINTS.fontSize.max} min={INPUT_CONSTRAINTS.fontSize.min} onChange={(v) => editToken(['typography', role, 'fontSize'], v)} step={INPUT_CONSTRAINTS.fontSize.step} value={t.fontSize} />
              <NumberInput label="Weight" max={INPUT_CONSTRAINTS.fontWeight.max} min={INPUT_CONSTRAINTS.fontWeight.min} onChange={(v) => editToken(['typography', role, 'fontWeight'], v)} step={INPUT_CONSTRAINTS.fontWeight.step} suffix="" value={t.fontWeight} />
              <NumberInput label="Height" max={INPUT_CONSTRAINTS.lineHeight.max} min={INPUT_CONSTRAINTS.lineHeight.min} onChange={(v) => editToken(['typography', role, 'lineHeight'], v)} step={INPUT_CONSTRAINTS.lineHeight.step} suffix="" value={t.lineHeight} />
            </div>
          )
        })}
      </AccordionSection>

      <AccordionSection defaultOpen={false} title="Spacing">
        {(Object.entries(resolvedTokens.spacing) as Array<[keyof SlideTokens['spacing'], number]>).map(([key, value]) => (
          <div key={key} style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
            {hasTokenOverride(['spacing', key]) && <OverrideDot />}
            <div style={{ flex: 1 }}>
              <NumberInput label={key} max={INPUT_CONSTRAINTS.spacing.max} min={INPUT_CONSTRAINTS.spacing.min} onChange={(v) => editToken(['spacing', key], v)} step={INPUT_CONSTRAINTS.spacing.step} value={value} />
            </div>
            {hasTokenOverride(['spacing', key]) && (
              <button onClick={() => clearOverrideToken(['spacing', key])} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 9 }} type="button">x</button>
            )}
          </div>
        ))}
      </AccordionSection>

      <AccordionSection defaultOpen={false} title="Radius">
        {(Object.entries(resolvedTokens.radius) as Array<[keyof SlideTokens['radius'], number]>).map(([key, value]) => (
          <div key={key} style={{ alignItems: 'center', display: 'flex', gap: 4 }}>
            {hasTokenOverride(['radius', key]) && <OverrideDot />}
            <div style={{ flex: 1 }}>
              <NumberInput label={key} max={INPUT_CONSTRAINTS.radius.max} min={INPUT_CONSTRAINTS.radius.min} onChange={(v) => editToken(['radius', key], v)} step={INPUT_CONSTRAINTS.radius.step} value={value} />
            </div>
            {hasTokenOverride(['radius', key]) && (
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
      {/* Header: Save */}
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
        <div style={{ alignItems: 'center', display: 'flex', gap: 8, position: 'relative' }}>
          <SaveStatusBadge error={saveError} savedLabel={saved === 'all' ? 'Applied' : 'Saved'} showSaved={!!saved} />
          <button
            disabled={saving}
            onClick={() => setShowSaveMenu((v) => !v)}
            style={{
              alignItems: 'center',
              background: saved ? editorTheme.success : 'transparent',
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
                onClick={() => { void handleSave() }}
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
                onClick={() => { void handleApplyToAll() }}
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
              {l.shortLabel}
            </span>
          </button>
        ))}
      </div>

      {/* Tabs: Frame / Tokens */}
      <div
        style={{
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'flex',
        }}
      >
        <button onClick={() => setTab('frame')} style={tabStyle('frame')} type="button">Frame</button>
        <button onClick={() => setTab('tokens')} style={tabStyle('tokens')} type="button">Tokens</button>
      </div>

      {/* Content */}
      <div style={{ overflowY: 'auto', padding: '0 12px 12px' }}>
        {tab === 'frame' && renderFrameEditor()}
        {tab === 'tokens' && renderTokens()}
      </div>
    </aside>
  )
}
