import { useCallback, useEffect, useMemo, useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import { DEFAULT_LAYOUT_ID } from '@/features/layout-registry/model/constants'
import { resolveFrame, resolveTokens } from '@/features/slide-master/model/resolve-config'
import type { LayoutConfig, MasterConfig } from '@/features/slide-master/model/types'
import { ResolvedSlidePreview } from '@/features/slide-master/ui/ResolvedSlidePreview'

type MasterScreenProps = {
  masterConfig: MasterConfig
  onDirtyChange?: () => void
  onMasterChange: (config: MasterConfig) => void
  onSave?: (config: MasterConfig) => Promise<void>
  saveError?: string | null
}

export function MasterScreen({ masterConfig, onDirtyChange, onMasterChange, onSave, saveError }: MasterScreenProps) {
  const layouts = useMemo(() => getAllLayouts(), [])
  const [layoutId, setLayoutId] = useState(() => getPreferredLayoutId(layouts))

  const layout = getLayout(layoutId)
  const layoutConfig = masterConfig.layouts[layoutId]

  useEffect(() => {
    const nextLayoutId = getResolvedLayoutId(layoutId, layouts)
    if (nextLayoutId !== layoutId) {
      setLayoutId(nextLayoutId)
    }
  }, [layoutId, layouts])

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
      slots: layout.previewSlots,
    }
  }, [layout, layoutConfig])

  const handleLayoutOverrideChange = useCallback((override: LayoutConfig) => {
    onMasterChange({
      ...masterConfig,
      layouts: { ...masterConfig.layouts, [layoutId]: override },
    })
    onDirtyChange?.()
  }, [masterConfig, layoutId, onMasterChange, onDirtyChange])

  const handleApplyToAll = useCallback(async () => {
    if (!layout) return
    const nextMaster = {
      ...masterConfig,
      frame: resolvedFrameValue,
      tokens: resolvedTokensValue,
      layouts: { ...masterConfig.layouts, [layoutId]: {} },
    }
    onMasterChange(nextMaster)
    onDirtyChange?.()
    await onSave?.(nextMaster)
  }, [layout, layoutId, masterConfig, onDirtyChange, onMasterChange, onSave, resolvedFrameValue, resolvedTokensValue])

  return (
    <section
      className="editor-layout"
      style={{ display: 'grid', gap: 0, height: '100%', minHeight: 0, overflow: 'hidden', position: 'relative' }}
    >
      <div
        className="preview-container"
        style={{ alignItems: 'center', background: editorTheme.previewBackground, display: 'flex', justifyContent: 'center', minHeight: 0, overflow: 'hidden' }}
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
        onSave={onSave ? () => onSave(masterConfig) : undefined}
        resolvedFrame={resolvedFrameValue}
        resolvedTokens={resolvedTokensValue}
        saveError={saveError}
      />
    </section>
  )
}

export function getPreferredLayoutId(layouts: Array<{ id: string }>): string {
  if (layouts.length === 0) return ''
  return layouts.some((layout) => layout.id === DEFAULT_LAYOUT_ID)
    ? DEFAULT_LAYOUT_ID
    : layouts[0].id
}

export function getResolvedLayoutId(currentLayoutId: string, layouts: Array<{ id: string }>): string {
  if (layouts.length === 0) return ''
  return layouts.some((layout) => layout.id === currentLayoutId)
    ? currentLayoutId
    : getPreferredLayoutId(layouts)
}
