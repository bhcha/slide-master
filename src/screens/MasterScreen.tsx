import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { baseSlideTokens, type SlideTokens } from '@/features/design-token/model'
import { deepMerge, type DeepPartial } from '@/features/design-token/model/deep-merge'
import { CssExportBlock } from '@/features/design-token/ui/CssExportBlock'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import type { LayoutDefinition } from '@/features/layout-registry/model/types'
import {
  defaultFrameConfig,
  SLIDE_HEIGHT,
  SLIDE_WIDTH,
} from '@/features/slide-master/model/constants'
import type { FrameConfig, LayoutConfig, MasterConfig } from '@/features/slide-master/model/types'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import { ShowcaseSlideBody } from '@/features/slide-master/ui/ShowcaseSlideBody'
import { useSlideScale } from '@/features/slide-master/ui/useSlideScale'

const DEFAULT_MASTER_CONFIG: MasterConfig = {
  frame: defaultFrameConfig,
  layouts: {},
  tokens: JSON.parse(JSON.stringify(baseSlideTokens)),
}

function resolveTokens(
  globalTokens: SlideTokens,
  layout: LayoutDefinition<unknown> | undefined,
  layoutConfig?: LayoutConfig
): SlideTokens {
  let tokens = globalTokens
  if (layout?.defaultTokenOverrides) {
    tokens = deepMerge(tokens, layout.defaultTokenOverrides)
  }
  if (layoutConfig?.tokenOverrides) {
    tokens = deepMerge(tokens, layoutConfig.tokenOverrides)
  }
  return tokens
}

function resolveFrame(
  globalFrame: FrameConfig,
  layout: LayoutDefinition<unknown> | undefined,
  layoutConfig?: LayoutConfig
): FrameConfig {
  let frame = globalFrame
  if (layout?.defaultFrameOverrides) {
    frame = deepMerge(
      frame as Record<string, unknown>,
      layout.defaultFrameOverrides as DeepPartial<Record<string, unknown>>
    ) as FrameConfig
  }
  if (layoutConfig?.frameOverrides) {
    frame = deepMerge(
      frame as Record<string, unknown>,
      layoutConfig.frameOverrides as DeepPartial<Record<string, unknown>>
    ) as FrameConfig
  }
  return frame
}

type MasterScreenProps = {
  onCloseExport?: () => void
  onDirtyChange?: (dirty: boolean) => void
  showExport?: boolean
}

export function MasterScreen({ onCloseExport, onDirtyChange, showExport }: MasterScreenProps) {
  const [dirty, setDirty] = useState(false)
  const markDirty = useCallback(() => {
    setDirty(true)
    onDirtyChange?.(true)
  }, [onDirtyChange])
  const clearDirty = useCallback(() => {
    setDirty(false)
    onDirtyChange?.(false)
  }, [onDirtyChange])

  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])
  const [config, setConfig] = useState<MasterConfig | null>(null)
  const [layoutId, setLayoutId] = useState('header-body-footer')
  const [loaded, setLoaded] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        setConfig({
          frame: data.frame ?? defaultFrameConfig,
          layouts: data.layouts ?? {},
          tokens: data.tokens ?? JSON.parse(JSON.stringify(baseSlideTokens)),
        })
        setLoaded(true)
      })
      .catch(() => {
        if (cancelled) return
        setConfig(DEFAULT_MASTER_CONFIG)
        setLoaded(true)
      })
    return () => { cancelled = true }
  }, [])

  const masterConfig = config ?? DEFAULT_MASTER_CONFIG
  const layout = getLayout(layoutId)
  const layoutConfig = masterConfig.layouts[layoutId]

  const resolvedTokens = useMemo(
    () => resolveTokens(masterConfig.tokens, layout, layoutConfig),
    [masterConfig.tokens, layout, layoutConfig]
  )
  const resolvedFrame = useMemo(
    () => resolveFrame(masterConfig.frame, layout, layoutConfig),
    [masterConfig.frame, layout, layoutConfig]
  )

  const handleSave = useCallback(async () => {
    await fetch('/api/config', {
      body: JSON.stringify(masterConfig),
      headers: { 'Content-Type': 'application/json' },
      method: 'PUT',
    })
    clearDirty()
  }, [masterConfig, clearDirty])

  const handleGlobalFrameChange = useCallback((frame: FrameConfig) => {
    setConfig((prev) => prev ? { ...prev, frame } : null)
    markDirty()
  }, [markDirty])

  const handleLayoutOverrideChange = useCallback((override: LayoutConfig) => {
    setConfig((prev) => {
      if (!prev) return null
      return {
        ...prev,
        layouts: { ...prev.layouts, [layoutId]: override },
      }
    })
    markDirty()
  }, [layoutId, markDirty])

  const handleApplyToAll = useCallback(() => {
    setConfig((prev) => {
      if (!prev) return null
      return {
        ...prev,
        tokens: resolvedTokens,
        layouts: { ...prev.layouts, [layoutId]: {} },
      }
    })
    markDirty()
  }, [layoutId, resolvedTokens, markDirty])

  const scale = useSlideScale(containerRef, SLIDE_WIDTH, SLIDE_HEIGHT)
  const layouts = useMemo(() => getAllLayouts(), [])
  const { footer, header, narrationBar, tag } = renderMasterFrame(resolvedFrame, resolvedTokens)

  const renderPreview = () => {
    if (!layout) return null
    const LayoutComponent = layout.Component

    if (layoutId === 'title-only') {
      return (
        <LayoutComponent
          slots={{
            narrationBar,
            tag,
            title: (
              <h1 style={{ color: resolvedTokens.colors.text, fontFamily: resolvedTokens.typography.heading.fontFamily, fontSize: resolvedTokens.typography.heading.fontSize, fontWeight: resolvedTokens.typography.heading.fontWeight, letterSpacing: resolvedTokens.typography.heading.letterSpacing, lineHeight: resolvedTokens.typography.heading.lineHeight, margin: 0 }}>
                Title Slide
              </h1>
            ),
            subtitle: (
              <p style={{ color: resolvedTokens.colors.textSecondary, fontFamily: resolvedTokens.typography.subheading.fontFamily, fontSize: resolvedTokens.typography.subheading.fontSize, fontWeight: resolvedTokens.typography.subheading.fontWeight, margin: 0 }}>
                Subtitle text here
              </p>
            ),
          }}
          tokens={resolvedTokens}
        />
      )
    }

    if (layoutId === 'two-column') {
      return (
        <LayoutComponent
          slots={{
            footer, footerBorderTop: resolvedFrame.footer?.borderTop,
            header, headerBorderBottom: resolvedFrame.header?.borderBottom,
            left: <ShowcaseSlideBody tokens={resolvedTokens} />,
            narrationBar,
            right: (
              <div style={{ alignContent: 'center', color: resolvedTokens.colors.textMuted, display: 'grid', fontFamily: resolvedTokens.typography.body.fontFamily, fontSize: resolvedTokens.typography.body.fontSize, height: '100%', justifyItems: 'center', textAlign: 'center' }}>
                Right Column
              </div>
            ),
          }}
          tokens={resolvedTokens}
        />
      )
    }

    if (layoutId === 'blank-canvas') {
      return (
        <LayoutComponent
          slots={{ content: <ShowcaseSlideBody tokens={resolvedTokens} />, narrationBar }}
          tokens={resolvedTokens}
        />
      )
    }

    return (
      <LayoutComponent
        slots={{
          body: <ShowcaseSlideBody tokens={resolvedTokens} />,
          footer, footerBorderTop: resolvedFrame.footer?.borderTop,
          header, headerBorderBottom: resolvedFrame.header?.borderBottom,
          narrationBar,
        }}
        tokens={resolvedTokens}
      />
    )
  }

  return (
    <section
      className="editor-layout"
      style={{ display: 'grid', gap: 0, height: '100%', minHeight: 0, overflow: 'hidden', position: 'relative' }}
    >
      <div
        ref={containerRef}
        className="preview-container"
        style={{ alignItems: 'center', background: '#e8e4de', display: 'flex', justifyContent: 'center', minHeight: 0, overflow: 'hidden' }}
      >
        {loaded ? (
          <div style={{ height: SLIDE_HEIGHT * scale, overflow: 'hidden', width: SLIDE_WIDTH * scale }}>
            <div style={{ height: SLIDE_HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left', width: SLIDE_WIDTH }}>
              {renderPreview()}
            </div>
          </div>
        ) : (
          <p style={{ color: editorTheme.textSecondary, fontSize: 14 }}>Loading...</p>
        )}
      </div>

      {loaded && (
        <MasterEditorPanel
          globalFrame={masterConfig.frame}
          globalTokens={masterConfig.tokens}
          layoutConfig={layoutConfig}
          layoutId={layoutId}
          layouts={layouts}
          onApplyToAll={handleApplyToAll}
          onGlobalFrameChange={handleGlobalFrameChange}
          onLayoutIdChange={setLayoutId}
          onLayoutOverrideChange={handleLayoutOverrideChange}
          onSave={handleSave}
          resolvedFrame={resolvedFrame}
          resolvedTokens={resolvedTokens}
        />
      )}

      {showExport && (
        <div
          onClick={onCloseExport}
          style={{ background: 'rgba(0,0,0,0.6)', display: 'grid', height: '100%', left: 0, placeItems: 'center', position: 'absolute', top: 0, width: '100%', zIndex: 100 }}
        >
          <div onClick={(e) => e.stopPropagation()} style={{ background: editorTheme.background, border: `1px solid ${editorTheme.border}`, borderRadius: 12, display: 'grid', gap: 12, gridTemplateRows: 'auto minmax(0, 1fr)', height: '80%', maxHeight: 600, maxWidth: 700, padding: 16, width: '90%' }}>
            <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: editorTheme.textPrimary, fontSize: 14, fontWeight: 700 }}>Export Master</span>
              <button onClick={onCloseExport} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 18 }} type="button">x</button>
            </div>
            <div style={{ overflow: 'auto' }}>
              <CssExportBlock frame={resolvedFrame} masterConfig={masterConfig} tokens={resolvedTokens} />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
