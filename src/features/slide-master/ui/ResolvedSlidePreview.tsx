import { useMemo, useRef } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { getLayout } from '@/features/layout-registry/model/registry'
import { SLIDE_HEIGHT, SLIDE_WIDTH } from '@/features/slide-master/model/constants'
import { resolveFrame, resolveTokens } from '@/features/slide-master/model/resolve-config'
import type { MasterConfig } from '@/features/slide-master/model/types'
import { useSlideScale } from '@/features/slide-master/ui/useSlideScale'
import type { SlideEntry } from '@/features/slide-deck/model/types'
import { buildSlotNodes } from '@/features/slide-deck/ui/buildSlotNodes'

type ResolvedSlidePreviewProps = {
  emptyLabel?: string
  masterConfig: MasterConfig
  slide: SlideEntry | undefined
}

export function ResolvedSlidePreview({
  emptyLabel = 'Select a slide to preview',
  masterConfig,
  slide,
}: ResolvedSlidePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scale = useSlideScale(containerRef, SLIDE_WIDTH, SLIDE_HEIGHT)

  const layout = slide ? getLayout(slide.layoutId) : undefined
  const layoutConfig = slide ? masterConfig.layouts[slide.layoutId] : undefined

  const resolvedTokens = useMemo(
    () => resolveTokens(masterConfig.tokens, layout, layoutConfig),
    [masterConfig.tokens, layout, layoutConfig]
  )

  const resolvedFrame = useMemo(
    () => resolveFrame(masterConfig.frame, layout, layoutConfig),
    [masterConfig.frame, layout, layoutConfig]
  )

  const slotNodes = useMemo(() => {
    if (!slide) return null
    return buildSlotNodes(slide, resolvedFrame, resolvedTokens)
  }, [slide, resolvedFrame, resolvedTokens, masterConfig])

  return (
    <div
      ref={containerRef}
      style={{
        alignItems: 'center',
        background: editorTheme.previewBackground,
        display: 'flex',
        flex: 1,
        height: '100%',
        justifyContent: 'center',
        minHeight: 0,
        minWidth: 0,
        overflow: 'hidden',
        width: '100%',
      }}
    >
      {slide && layout && slotNodes ? (
        <div style={{ height: SLIDE_HEIGHT * scale, overflow: 'hidden', width: SLIDE_WIDTH * scale }}>
          <div style={{ height: SLIDE_HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left', width: SLIDE_WIDTH }}>
            <layout.Component slots={slotNodes} tokens={resolvedTokens} />
          </div>
        </div>
      ) : (
        <p style={{ color: editorTheme.textSecondary, fontSize: 14 }}>{emptyLabel}</p>
      )}
    </div>
  )
}
