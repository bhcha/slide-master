import { useCallback, useMemo, useState } from 'react'

import { CssExportBlock } from '@/features/design-token/ui/CssExportBlock'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import type { LayoutConfig, MasterConfig } from '@/features/slide-master/model/types'
import { ResolvedSlidePreview } from '@/features/slide-master/ui/ResolvedSlidePreview'

type MasterScreenProps = {
  masterConfig: MasterConfig
  onCloseExport?: () => void
  onDirtyChange?: () => void
  onMasterChange: (config: MasterConfig) => void
  showExport?: boolean
}

export function MasterScreen({ masterConfig, onCloseExport, onDirtyChange, onMasterChange, showExport }: MasterScreenProps) {
  const [layoutId, setLayoutId] = useState('header-body-footer')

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

  const handleLayoutOverrideChange = useCallback((override: LayoutConfig) => {
    onMasterChange({
      ...masterConfig,
      layouts: { ...masterConfig.layouts, [layoutId]: override },
    })
    onDirtyChange?.()
  }, [masterConfig, layoutId, onMasterChange, onDirtyChange])

  const handleApplyToAll = useCallback(() => {
    if (!layout) return
    onMasterChange({
      ...masterConfig,
      layouts: { ...masterConfig.layouts, [layoutId]: {} },
    })
    onDirtyChange?.()
  }, [layout, layoutId, masterConfig, onMasterChange, onDirtyChange])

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
        <ResolvedSlidePreview emptyLabel="Select a layout to preview" masterConfig={masterConfig} slide={previewSlide} />
      </div>

      <MasterEditorPanel
        globalFrame={masterConfig.frame}
        globalTokens={masterConfig.tokens}
        layoutConfig={layoutConfig}
        layoutId={layoutId}
        layouts={layouts}
        onApplyToAll={handleApplyToAll}
        onLayoutIdChange={setLayoutId}
        onLayoutOverrideChange={handleLayoutOverrideChange}
        resolvedFrame={masterConfig.frame}
        resolvedTokens={masterConfig.tokens}
      />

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
