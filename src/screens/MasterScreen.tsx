import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { baseSlideTokens, type SlideTokens } from '@/features/design-token/model'
import { CssExportBlock } from '@/features/design-token/ui/CssExportBlock'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import {
  defaultFrameConfig,
  SLIDE_HEIGHT,
  SLIDE_WIDTH,
} from '@/features/slide-master/model/constants'
import { resolveFrame, resolveTokens } from '@/features/slide-master/model/resolve-config'
import type { FrameConfig, LayoutConfig, MasterConfig } from '@/features/slide-master/model/types'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import { useSlideScale } from '@/features/slide-master/ui/useSlideScale'

const DEFAULT_MASTER_CONFIG: MasterConfig = {
  frame: defaultFrameConfig,
  layouts: {},
  tokens: JSON.parse(JSON.stringify(baseSlideTokens)),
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
        frame: resolvedFrame,
        tokens: resolvedTokens,
        layouts: { ...prev.layouts, [layoutId]: {} },
      }
    })
    markDirty()
  }, [layoutId, resolvedTokens, resolvedFrame, markDirty])

  const scale = useSlideScale(containerRef, SLIDE_WIDTH, SLIDE_HEIGHT)
  const layouts = useMemo(() => getAllLayouts(), [])
  const { footer, header, narrationBar, tag } = renderMasterFrame(resolvedFrame, resolvedTokens)

  const renderPreview = () => {
    if (!layout) return null
    const slots = layout.buildPreviewSlots(resolvedTokens, resolvedFrame, narrationBar, tag, header, footer)
    return <layout.Component slots={slots} tokens={resolvedTokens} />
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
