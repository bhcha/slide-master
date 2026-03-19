import { useCallback, useEffect, useMemo, useState } from 'react'

import { CssExportBlock } from '@/features/design-token/ui/CssExportBlock'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import {
  defaultFrameConfig,
} from '@/features/slide-master/model/constants'
import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import type { FrameConfig, LayoutConfig, MasterConfig } from '@/features/slide-master/model/types'
import { ResolvedSlidePreview } from '@/features/slide-master/ui/ResolvedSlidePreview'

const DEFAULT_MASTER_CONFIG: MasterConfig = createDefaultMasterConfig()

type MasterScreenProps = {
  onCloseExport?: () => void
  onDirtyChange?: (dirty: boolean) => void
  showExport?: boolean
}

export function MasterScreen({ onCloseExport, onDirtyChange, showExport }: MasterScreenProps) {
  const [dirty, setDirty] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const markDirty = useCallback(() => {
    setDirty(true)
    onDirtyChange?.(true)
    setSaveError(null)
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

  useEffect(() => {
    let cancelled = false
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        setConfig({
          frame: data.frame ?? defaultFrameConfig,
          layouts: data.layouts ?? {},
          tokens: data.tokens ?? createDefaultMasterConfig().tokens,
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
  const previewSlide = useMemo(() => {
    if (!layout) return undefined
    return {
      id: `preview-${layout.id}`,
      layoutId: layout.id,
      slots: layout.previewSlide,
    }
  }, [layout])

  const handleSave = useCallback(async () => {
    const response = await fetch('/api/config', {
      body: JSON.stringify(masterConfig),
      headers: { 'Content-Type': 'application/json' },
      method: 'PUT',
    })
    if (!response.ok) {
      const message = await response.text()
      setSaveError(message || 'Failed to save master config.')
      throw new Error(message || 'Failed to save master config.')
    }
    setSaveError(null)
    clearDirty()
  }, [masterConfig, clearDirty])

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
      if (!layout) return prev
      return {
        ...prev,
        frame: masterConfig.frame,
        tokens: masterConfig.tokens,
        layouts: { ...prev.layouts, [layoutId]: {} },
      }
    })
    markDirty()
  }, [layout, layoutId, masterConfig.frame, masterConfig.tokens, markDirty])
  const layouts = useMemo(() => getAllLayouts(), [])

  return (
    <section
      className="editor-layout"
      style={{ display: 'grid', gap: 0, height: '100%', minHeight: 0, overflow: 'hidden', position: 'relative' }}
    >
      <div
        className="preview-container"
        style={{ alignItems: 'center', background: '#e8e4de', display: 'flex', justifyContent: 'center', minHeight: 0, overflow: 'hidden' }}
      >
        {loaded ? (
          <ResolvedSlidePreview emptyLabel="Select a layout to preview" masterConfig={masterConfig} slide={previewSlide} />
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
          onLayoutIdChange={setLayoutId}
          onLayoutOverrideChange={handleLayoutOverrideChange}
          onSave={handleSave}
          saveError={saveError}
          resolvedFrame={previewSlide ? masterConfig.frame : masterConfig.frame}
          resolvedTokens={masterConfig.tokens}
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
              <CssExportBlock frame={masterConfig.frame} masterConfig={masterConfig} tokens={masterConfig.tokens} />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
