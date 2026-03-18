'use client'

import { layoutRegistry } from '@/features/layout-registry/model/registry'
import type { HeaderBodyFooterSlots } from '@/features/layout-registry/model/types'
import type { SlideDefinition } from '@/features/slide-master/model/types'
import { useSlideMaster } from '@/features/slide-master/ui/SlideMasterProvider'
import { TextSlideBody } from '@/features/slide-master/ui/TextSlideBody'
import { renderFrameSlots } from './render-frame-slots'

type SlideRendererProps = {
  slide: SlideDefinition
}

export function SlideRenderer({ slide }: SlideRendererProps) {
  const master = useSlideMaster()
  const layout = layoutRegistry[slide.layoutId]

  if (!layout) {
    throw new Error(`Unknown layout: ${slide.layoutId}`)
  }

  const LayoutComponent = layout.Component
  const { footer, header } = renderFrameSlots(slide.frame, master.tokens)

  const frameSlots: HeaderBodyFooterSlots = {
    body:
      slide.type === 'text' ? (
        <TextSlideBody slide={slide} tokens={master.tokens} />
      ) : null,
    footer,
    header,
  }

  return <LayoutComponent slots={frameSlots} tokens={master.tokens} />
}
