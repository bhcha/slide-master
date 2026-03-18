import { useState } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'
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
    <svg
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      width={size}
    >
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  )
}

function ExportIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      width={size}
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  )
}

type Tab = 'export' | 'frame' | 'tokens'

type MasterEditorPanelProps = {
  frame: FrameConfig
  onFrameChange: (frame: FrameConfig) => void
  onSave?: () => Promise<void>
  onTokensChange: (tokens: SlideTokens) => void
  tokens: SlideTokens
}

export function MasterEditorPanel({
  frame,
  onFrameChange,
  onSave,
  onTokensChange,
  tokens,
}: MasterEditorPanelProps) {
  const [tab, setTab] = useState<Tab>('frame')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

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

  const updateColor = (key: keyof SlideTokens['colors'], value: string) => {
    onTokensChange({ ...tokens, colors: { ...tokens.colors, [key]: value } })
  }

  const updateSpacing = (key: keyof SlideTokens['spacing'], value: number) => {
    onTokensChange({ ...tokens, spacing: { ...tokens.spacing, [key]: value } })
  }

  const updateRadius = (key: keyof SlideTokens['radius'], value: number) => {
    onTokensChange({ ...tokens, radius: { ...tokens.radius, [key]: value } })
  }

  const updateTypography = (
    role: keyof SlideTokens['typography'],
    key: string,
    value: number | string
  ) => {
    onTokensChange({
      ...tokens,
      typography: {
        ...tokens.typography,
        [role]: { ...tokens.typography[role], [key]: value },
      },
    })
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
      {/* Header */}
      <div
        style={{
          alignItems: 'center',
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'flex',
          justifyContent: 'space-between',
          padding: '8px 12px',
        }}
      >
        <span
          style={{
            color: editorTheme.textSecondary,
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          Editor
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
            onClick={() => setTab(tab === 'export' ? 'frame' : 'export')}
            style={{
              alignItems: 'center',
              background: tab === 'export' ? editorTheme.primary : 'transparent',
              border: 'none',
              borderRadius: 4,
              color: tab === 'export' ? '#fff' : editorTheme.textSecondary,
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

      {/* Tabs */}
      <div
        style={{
          borderBottom: `1px solid ${editorTheme.border}`,
          display: tab === 'export' ? 'none' : 'flex',
        }}
      >
        <button onClick={() => setTab('frame')} style={tabStyle('frame')} type="button">
          Frame
        </button>
        <button onClick={() => setTab('tokens')} style={tabStyle('tokens')} type="button">
          Tokens
        </button>
      </div>

      {/* Content */}
      <div style={{ overflowY: 'auto', padding: '0 12px 12px' }}>
        {tab === 'export' && (
          <div style={{ paddingTop: 8 }}>
            <CssExportBlock compact frame={frame} tokens={tokens} />
          </div>
        )}

        {tab === 'frame' && (
          <>
            <AccordionSection title="Header">
              <SegmentButton
                label="Align"
                onChange={(v) =>
                  onFrameChange({
                    ...frame,
                    header: { ...frame.header, align: v as 'center' | 'left' },
                  })
                }
                options={[
                  { label: 'Center', value: 'center' },
                  { label: 'Left', value: 'left' },
                ]}
                value={frame.header?.align ?? 'center'}
              />
              <ToggleRow
                checked={frame.header?.borderBottom !== false}
                label="Border"
                onChange={(on) =>
                  onFrameChange({
                    ...frame,
                    header: { ...frame.header, borderBottom: on },
                  })
                }
              />
              <ToggleRow
                checked={!!frame.header?.tag}
                label="Tag"
                onChange={(on) =>
                  onFrameChange({
                    ...frame,
                    header: {
                      ...frame.header,
                      tag: on
                        ? { text: frame.header?.tag?.text || 'INTRO', variant: 'badge' }
                        : undefined,
                    },
                  })
                }
              >
                <TextInput
                  label="Text"
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      header: { ...frame.header, tag: { ...frame.header!.tag!, text: v } },
                    })
                  }
                  value={frame.header?.tag?.text ?? ''}
                />
                <SegmentButton
                  label="Style"
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      header: {
                        ...frame.header,
                        tag: { ...frame.header!.tag!, variant: v as 'badge' | 'text' },
                      },
                    })
                  }
                  options={[
                    { label: 'Badge', value: 'badge' },
                    { label: 'Text', value: 'text' },
                  ]}
                  value={frame.header?.tag?.variant ?? 'badge'}
                />
              </ToggleRow>
              <ToggleRow
                checked={!!frame.header?.title}
                label="Title"
                onChange={(on) =>
                  onFrameChange({
                    ...frame,
                    header: {
                      ...frame.header,
                      title: on
                        ? { text: frame.header?.title?.text || '슬라이드 제목' }
                        : undefined,
                    },
                  })
                }
              >
                <TextInput
                  label="Text"
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      header: { ...frame.header, title: { ...frame.header!.title!, text: v } },
                    })
                  }
                  value={frame.header?.title?.text ?? ''}
                />
              </ToggleRow>
              <ToggleRow
                checked={!!frame.header?.subtitle}
                label="Subtitle"
                onChange={(on) =>
                  onFrameChange({
                    ...frame,
                    header: {
                      ...frame.header,
                      subtitle: on
                        ? { text: frame.header?.subtitle?.text || '부제목' }
                        : undefined,
                    },
                  })
                }
              >
                <TextInput
                  label="Text"
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      header: {
                        ...frame.header,
                        subtitle: { ...frame.header!.subtitle!, text: v },
                      },
                    })
                  }
                  value={frame.header?.subtitle?.text ?? ''}
                />
              </ToggleRow>
            </AccordionSection>

            <AccordionSection title="Footer">
              <SegmentButton
                label="Align"
                onChange={(v) =>
                  onFrameChange({
                    ...frame,
                    footer: { ...frame.footer, align: v as 'center' | 'left' },
                  })
                }
                options={[
                  { label: 'Between', value: 'left' },
                  { label: 'Center', value: 'center' },
                ]}
                value={frame.footer?.align ?? 'left'}
              />
              <ToggleRow
                checked={frame.footer?.borderTop !== false}
                label="Border"
                onChange={(on) =>
                  onFrameChange({
                    ...frame,
                    footer: { ...frame.footer, borderTop: on },
                  })
                }
              />
              <ToggleRow
                checked={!!frame.footer?.left}
                label="Left"
                onChange={(on) =>
                  onFrameChange({
                    ...frame,
                    footer: {
                      ...frame.footer,
                      left: on
                        ? { text: frame.footer?.left?.text || 'Footer Left' }
                        : undefined,
                    },
                  })
                }
              >
                <TextInput
                  label="Text"
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      footer: { ...frame.footer, left: { ...frame.footer!.left!, text: v } },
                    })
                  }
                  value={frame.footer?.left?.text ?? ''}
                />
              </ToggleRow>
              <ToggleRow
                checked={!!frame.footer?.right}
                label="Right"
                onChange={(on) =>
                  onFrameChange({
                    ...frame,
                    footer: {
                      ...frame.footer,
                      right: on
                        ? { text: frame.footer?.right?.text || 'Footer Right' }
                        : undefined,
                    },
                  })
                }
              >
                <TextInput
                  label="Text"
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      footer: { ...frame.footer, right: { ...frame.footer!.right!, text: v } },
                    })
                  }
                  value={frame.footer?.right?.text ?? ''}
                />
              </ToggleRow>
            </AccordionSection>

            <AccordionSection title="Narration Bar">
              <TextInput
                label="Text"
                onChange={(v) =>
                  onFrameChange({
                    ...frame,
                    narrationBar: v ? { text: v } : undefined,
                  })
                }
                placeholder="비우면 숨김"
                value={frame.narrationBar?.text ?? ''}
              />
            </AccordionSection>
          </>
        )}

        {tab === 'tokens' && (
          <>
            <AccordionSection title="Colors">
              {(
                Object.entries(tokens.colors) as Array<
                  [keyof SlideTokens['colors'], string]
                >
              ).map(([key, value]) => (
                <ColorInput
                  key={key}
                  label={key}
                  onChange={(v) => updateColor(key, v)}
                  value={value}
                />
              ))}
            </AccordionSection>

            <AccordionSection defaultOpen={false} title="Typography">
              {(
                Object.keys(tokens.typography) as Array<
                  keyof SlideTokens['typography']
                >
              ).map((role) => {
                const t = tokens.typography[role]
                return (
                  <div key={role} style={{ display: 'grid', gap: 3 }}>
                    <span
                      style={{
                        color: editorTheme.primary,
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                      }}
                    >
                      {role}
                    </span>
                    <NumberInput
                      label="Size"
                      max={120}
                      min={8}
                      onChange={(v) => updateTypography(role, 'fontSize', v)}
                      value={t.fontSize}
                    />
                    <NumberInput
                      label="Weight"
                      max={900}
                      min={100}
                      onChange={(v) => updateTypography(role, 'fontWeight', v)}
                      step={100}
                      suffix=""
                      value={t.fontWeight}
                    />
                    <NumberInput
                      label="Height"
                      max={3}
                      min={0.8}
                      onChange={(v) => updateTypography(role, 'lineHeight', v)}
                      step={0.05}
                      suffix=""
                      value={t.lineHeight}
                    />
                  </div>
                )
              })}
            </AccordionSection>

            <AccordionSection defaultOpen={false} title="Spacing">
              {(
                Object.entries(tokens.spacing) as Array<
                  [keyof SlideTokens['spacing'], number]
                >
              ).map(([key, value]) => (
                <NumberInput
                  key={key}
                  label={key}
                  max={300}
                  onChange={(v) => updateSpacing(key, v)}
                  value={value}
                />
              ))}
            </AccordionSection>

            <AccordionSection defaultOpen={false} title="Radius">
              {(
                Object.entries(tokens.radius) as Array<
                  [keyof SlideTokens['radius'], number]
                >
              ).map(([key, value]) => (
                <NumberInput
                  key={key}
                  label={key}
                  max={60}
                  onChange={(v) => updateRadius(key, v)}
                  value={value}
                />
              ))}
            </AccordionSection>
          </>
        )}
      </div>
    </aside>
  )
}
