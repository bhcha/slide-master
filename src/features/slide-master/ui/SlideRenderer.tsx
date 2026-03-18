'use client'

import { getLayout } from '@/features/layout-registry/model/registry'
import type { SlideDefinition } from '@/features/slide-master/model/types'
import { useSlideMaster } from '@/features/slide-master/ui/SlideMasterProvider'
import { TextSlideBody } from '@/features/slide-master/ui/TextSlideBody'
import { renderMasterFrame } from './render-master-frame'

type SlideRendererProps = {
  slide: SlideDefinition
}

export function SlideRenderer({ slide }: SlideRendererProps) {
  const master = useSlideMaster()
  const layout = getLayout(slide.layoutId)

  if (!layout) {
    throw new Error(`Unknown layout: ${slide.layoutId}`)
  }

  const LayoutComponent = layout.Component
  const { footer, header, subtitleBar } = renderMasterFrame(
    master.frame,
    master.tokens
  )

  return (
    <LayoutComponent
      slots={{
        body:
          slide.type === 'text' ? (
            <TextSlideBody slide={slide} tokens={master.tokens} />
          ) : null,
        footer,
        footerBorderTop: master.frame.footer?.borderTop,
        header,
        headerBorderBottom: master.frame.header?.borderBottom,
        subtitleBar,
      }}
      tokens={master.tokens}
    />
  )
}
