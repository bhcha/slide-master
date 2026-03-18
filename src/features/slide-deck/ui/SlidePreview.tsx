import { useMemo, useRef } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import { deepMerge } from '@/features/design-token/model/deep-merge'
import { getLayout } from '@/features/layout-registry/model/registry'
import { SLIDE_HEIGHT, SLIDE_WIDTH } from '@/features/slide-master/model/constants'
import type { FrameConfig, MasterConfig } from '@/features/slide-master/model/types'
import { useSlideScale } from '@/features/slide-master/ui/useSlideScale'
import type { SlideEntry } from '../model/types'
import { buildSlotNodes } from './buildSlotNodes'

type SlidePreviewProps = {
  masterConfig: MasterConfig
  slide: SlideEntry | undefined
}

export function SlidePreview({ masterConfig, slide }: SlidePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const scale = useSlideScale(containerRef, SLIDE_WIDTH, SLIDE_HEIGHT)

  const layout = slide ? getLayout(slide.layoutId) : undefined
  const layoutConfig = slide ? masterConfig.layouts[slide.layoutId] : undefined

  const resolvedTokens: SlideTokens = useMemo(() => {
    let tokens = masterConfig.tokens
    if (layout?.defaultTokenOverrides) tokens = deepMerge(tokens, layout.defaultTokenOverrides)
    if (layoutConfig?.tokenOverrides) tokens = deepMerge(tokens, layoutConfig.tokenOverrides)
    return tokens
  }, [masterConfig.tokens, layout, layoutConfig])

  const resolvedFrame: FrameConfig = useMemo(() => {
    let frame = masterConfig.frame
    if (layout?.defaultFrameOverrides) {
      frame = deepMerge(frame as Record<string, unknown>, layout.defaultFrameOverrides as Record<string, unknown>) as FrameConfig
    }
    return frame
  }, [masterConfig.frame, layout])

  const slotNodes = useMemo(() => {
    if (!slide) return null
    return buildSlotNodes(slide, resolvedFrame, resolvedTokens)
  }, [slide, resolvedFrame, resolvedTokens])

  return (
    <div
      ref={containerRef}
      style={{
        alignItems: 'center',
        background: '#e8e4de',
        display: 'flex',
        height: '100%',
        justifyContent: 'center',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {slide && layout && slotNodes ? (
        <div style={{ height: SLIDE_HEIGHT * scale, overflow: 'hidden', width: SLIDE_WIDTH * scale }}>
          <div style={{ height: SLIDE_HEIGHT, transform: `scale(${scale})`, transformOrigin: 'top left', width: SLIDE_WIDTH }}>
            <layout.Component slots={slotNodes} tokens={resolvedTokens} />
          </div>
        </div>
      ) : (
        <p style={{ color: '#999', fontSize: 14 }}>Select a slide to preview</p>
      )}
    </div>
  )
}
