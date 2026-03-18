'use client'

import { useState } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { CssExportBlock } from './CssExportBlock'
import { editorTheme } from './editor-theme'
import { ColorInput } from './editors/ColorInput'
import { NumberInput } from './editors/NumberInput'
import { SelectInput } from './editors/SelectInput'
import { TextInput } from './editors/TextInput'
import { ToggleRow } from './editors/ToggleRow'
import { TokenCard } from './TokenCard'

function SaveIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      fill='none'
      height={size}
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      viewBox='0 0 24 24'
      width={size}
    >
      <path d='M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z' />
      <polyline points='17 21 17 13 7 13 7 21' />
      <polyline points='7 3 7 8 15 8' />
    </svg>
  )
}

function ExportIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      fill='none'
      height={size}
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      viewBox='0 0 24 24'
      width={size}
    >
      <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
      <polyline points='17 8 12 3 7 8' />
      <line x1='12' x2='12' y1='3' y2='15' />
    </svg>
  )
}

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
  const [showExport, setShowExport] = useState(false)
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
    onTokensChange({
      ...tokens,
      colors: { ...tokens.colors, [key]: value },
    })
  }

  const updateSpacing = (key: keyof SlideTokens['spacing'], value: number) => {
    onTokensChange({
      ...tokens,
      spacing: { ...tokens.spacing, [key]: value },
    })
  }

  const updateRadius = (key: keyof SlideTokens['radius'], value: number) => {
    onTokensChange({
      ...tokens,
      radius: { ...tokens.radius, [key]: value },
    })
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

  return (
    <aside
      style={{
        background: editorTheme.surface,
        border: `1px solid ${editorTheme.border}`,
        borderRadius: 24,
        display: 'grid',
        gap: 10,
        gridTemplateRows: 'auto minmax(0, 1fr)',
        minHeight: 0,
        overflow: 'hidden',
        padding: 14,
      }}
    >
      <div
        style={{
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 12,
        }}
      >
        <p
          style={{
            color: editorTheme.textSecondary,
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.08em',
            margin: 0,
            textTransform: 'uppercase',
          }}
        >
          Master Editor
        </p>
        <div style={{ display: 'flex', gap: 4 }}>
          <button
            disabled={saving}
            onClick={handleSave}
            style={{
              alignItems: 'center',
              background: saved ? '#2d8a4e' : 'transparent',
              border: `1px solid ${saved ? '#2d8a4e' : editorTheme.border}`,
              borderRadius: 8,
              color: saved ? '#fff' : editorTheme.textSecondary,
              cursor: saving ? 'wait' : 'pointer',
              display: 'flex',
              gap: 4,
              opacity: saving ? 0.5 : 1,
              padding: '4px 8px',
            }}
            title='Save'
            type='button'
          >
            <SaveIcon size={14} />
            <span style={{ fontSize: 11, fontWeight: 600 }}>
              {saved ? 'Saved' : 'Save'}
            </span>
          </button>
          <button
            onClick={() => setShowExport((v) => !v)}
            style={{
              alignItems: 'center',
              background: showExport ? editorTheme.primary : 'transparent',
              border: `1px solid ${showExport ? editorTheme.primary : editorTheme.border}`,
              borderRadius: 8,
              color: showExport ? '#fff' : editorTheme.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              gap: 4,
              padding: '4px 8px',
            }}
            title='Export'
            type='button'
          >
            <ExportIcon size={14} />
            <span style={{ fontSize: 11, fontWeight: 600 }}>Export</span>
          </button>
        </div>
      </div>

      <div style={{ minHeight: 0, overflowY: 'auto' }}>
        {showExport ? (
          <CssExportBlock compact frame={frame} tokens={tokens} />
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {/* Frame: Header */}
            <TokenCard collapsible compact title='Header Frame'>
              <div style={{ display: 'grid', gap: 10 }}>
                <SelectInput
                  label='Align'
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      header: {
                        ...frame.header,
                        align: v as 'center' | 'left',
                      },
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
                  label='Bottom Border'
                  onChange={(on) =>
                    onFrameChange({
                      ...frame,
                      header: {
                        ...frame.header,
                        borderBottom: on,
                      },
                    })
                  }
                />
                <ToggleRow
                  checked={!!frame.header?.tag}
                  label='Tag'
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
                  <div style={{ display: 'grid', gap: 6 }}>
                    <TextInput
                      label='Text'
                      onChange={(v) =>
                        onFrameChange({
                          ...frame,
                          header: {
                            ...frame.header,
                            tag: { ...frame.header!.tag!, text: v },
                          },
                        })
                      }
                      placeholder='INTRO, CONCEPT...'
                      value={frame.header?.tag?.text ?? ''}
                    />
                    <SelectInput
                      label='Style'
                      onChange={(v) =>
                        onFrameChange({
                          ...frame,
                          header: {
                            ...frame.header,
                            tag: {
                              ...frame.header!.tag!,
                              variant: v as 'badge' | 'text',
                            },
                          },
                        })
                      }
                      options={[
                        { label: 'Badge', value: 'badge' },
                        { label: 'Text', value: 'text' },
                      ]}
                      value={frame.header?.tag?.variant ?? 'badge'}
                    />
                  </div>
                </ToggleRow>
                <ToggleRow
                  checked={!!frame.header?.title}
                  label='Title'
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
                    label='Text'
                    onChange={(v) =>
                      onFrameChange({
                        ...frame,
                        header: {
                          ...frame.header,
                          title: { ...frame.header!.title!, text: v },
                        },
                      })
                    }
                    placeholder='슬라이드 제목'
                    value={frame.header?.title?.text ?? ''}
                  />
                </ToggleRow>
                <ToggleRow
                  checked={!!frame.header?.subtitle}
                  label='Subtitle'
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
                    label='Text'
                    onChange={(v) =>
                      onFrameChange({
                        ...frame,
                        header: {
                          ...frame.header,
                          subtitle: { ...frame.header!.subtitle!, text: v },
                        },
                      })
                    }
                    placeholder='부제목'
                    value={frame.header?.subtitle?.text ?? ''}
                  />
                </ToggleRow>
              </div>
            </TokenCard>

            {/* Frame: Footer */}
            <TokenCard collapsible compact title='Footer Frame'>
              <div style={{ display: 'grid', gap: 10 }}>
                <SelectInput
                  label='Align'
                  onChange={(v) =>
                    onFrameChange({
                      ...frame,
                      footer: {
                        ...frame.footer,
                        align: v as 'center' | 'left',
                      },
                    })
                  }
                  options={[
                    { label: 'Space Between', value: 'left' },
                    { label: 'Center', value: 'center' },
                  ]}
                  value={frame.footer?.align ?? 'left'}
                />
                <ToggleRow
                  checked={frame.footer?.borderTop !== false}
                  label='Top Border'
                  onChange={(on) =>
                    onFrameChange({
                      ...frame,
                      footer: {
                        ...frame.footer,
                        borderTop: on,
                      },
                    })
                  }
                />
                <ToggleRow
                  checked={!!frame.footer?.left}
                  label='Left'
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
                    label='Text'
                    onChange={(v) =>
                      onFrameChange({
                        ...frame,
                        footer: {
                          ...frame.footer,
                          left: { ...frame.footer!.left!, text: v },
                        },
                      })
                    }
                    placeholder='왼쪽 텍스트'
                    value={frame.footer?.left?.text ?? ''}
                  />
                </ToggleRow>
                <ToggleRow
                  checked={!!frame.footer?.right}
                  label='Right'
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
                    label='Text'
                    onChange={(v) =>
                      onFrameChange({
                        ...frame,
                        footer: {
                          ...frame.footer,
                          right: { ...frame.footer!.right!, text: v },
                        },
                      })
                    }
                    placeholder='오른쪽 텍스트'
                    value={frame.footer?.right?.text ?? ''}
                  />
                </ToggleRow>
              </div>
            </TokenCard>

            {/* Frame: Subtitle Bar */}
            <TokenCard collapsible compact title='Subtitle Bar'>
              <TextInput
                label='Narration text'
                onChange={(v) =>
                  onFrameChange({
                    ...frame,
                    subtitleBar: v ? { text: v } : undefined,
                  })
                }
                placeholder='자막 텍스트 (비우면 숨김)'
                value={frame.subtitleBar?.text ?? ''}
              />
            </TokenCard>

            {/* Colors */}
            <TokenCard collapsible compact title='Colors'>
              <div style={{ display: 'grid', gap: 6 }}>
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
              </div>
            </TokenCard>

            {/* Typography */}
            <TokenCard collapsible compact defaultOpen={false} title='Typography'>
              <div style={{ display: 'grid', gap: 12 }}>
                {(
                  Object.keys(tokens.typography) as Array<
                    keyof SlideTokens['typography']
                  >
                ).map((role) => {
                  const t = tokens.typography[role]
                  return (
                    <div key={role} style={{ display: 'grid', gap: 4 }}>
                      <span
                        style={{
                          color: editorTheme.textSecondary,
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        {role}
                      </span>
                      <NumberInput
                        label='Size'
                        max={120}
                        min={8}
                        onChange={(v) =>
                          updateTypography(role, 'fontSize', v)
                        }
                        value={t.fontSize}
                      />
                      <NumberInput
                        label='Weight'
                        max={900}
                        min={100}
                        onChange={(v) =>
                          updateTypography(role, 'fontWeight', v)
                        }
                        step={100}
                        suffix=''
                        value={t.fontWeight}
                      />
                      <NumberInput
                        label='Line Height'
                        max={3}
                        min={0.8}
                        onChange={(v) =>
                          updateTypography(role, 'lineHeight', v)
                        }
                        step={0.05}
                        suffix=''
                        value={t.lineHeight}
                      />
                    </div>
                  )
                })}
              </div>
            </TokenCard>

            {/* Spacing */}
            <TokenCard collapsible compact defaultOpen={false} title='Spacing'>
              <div style={{ display: 'grid', gap: 6 }}>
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
              </div>
            </TokenCard>

            {/* Radius */}
            <TokenCard collapsible compact defaultOpen={false} title='Radius'>
              <div style={{ display: 'grid', gap: 6 }}>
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
              </div>
            </TokenCard>
          </div>
        )}
      </div>
    </aside>
  )
}
