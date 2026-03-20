import { useCallback, useMemo, useState } from 'react'

import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import { resolveFrame, resolveTokens } from '@/features/slide-master/model/resolve-config'
import type { LayoutConfig, MasterConfig } from '@/features/slide-master/model/types'
import { ResolvedSlidePreview } from '@/features/slide-master/ui/ResolvedSlidePreview'

type MasterScreenProps = {
  masterConfig: MasterConfig
  onDirtyChange?: () => void
  onMasterChange: (config: MasterConfig) => void
}

export function MasterScreen({ masterConfig, onDirtyChange, onMasterChange }: MasterScreenProps) {
  const [layoutId, setLayoutId] = useState('header-body-footer')

  const layout = getLayout(layoutId)
  const layoutConfig = masterConfig.layouts[layoutId]

  const resolvedTokensValue = useMemo(
    () => resolveTokens(masterConfig.tokens, layout, layoutConfig),
    [masterConfig.tokens, layout, layoutConfig]
  )
  const resolvedFrameValue = useMemo(
    () => resolveFrame(masterConfig.frame, layout, layoutConfig),
    [masterConfig.frame, layout, layoutConfig]
  )

  const previewSlide = useMemo(() => {
    if (!layout) return undefined
    return {
      id: `preview-${layout.id}`,
      layoutId: layout.id,
      slots: layout.previewSlide,
    }
  }, [layout, layoutConfig])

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
      frame: resolvedFrameValue,
      tokens: resolvedTokensValue,
      layouts: { ...masterConfig.layouts, [layoutId]: {} },
    })
    onDirtyChange?.()
  }, [layout, layoutId, masterConfig, resolvedFrameValue, resolvedTokensValue, onMasterChange, onDirtyChange])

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
        resolvedFrame={resolvedFrameValue}
        resolvedTokens={resolvedTokensValue}
      />
    </section>
  )
}
