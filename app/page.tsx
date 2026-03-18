'use client'

import { useRef, useState } from 'react'

import { baseSlideTokens, type SlideTokens } from '@/features/design-token/model'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { HeaderBodyFooterLayout } from '@/features/layout-registry/ui/HeaderBodyFooter/HeaderBodyFooterLayout'
import {
  defaultFrameConfig,
  SLIDE_HEIGHT,
  SLIDE_WIDTH,
} from '@/features/slide-master/model/constants'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import { ShowcaseSlideBody } from '@/features/slide-master/ui/ShowcaseSlideBody'
import { useSlideScale } from '@/features/slide-master/ui/useSlideScale'

export default function HomePage() {
  const [tokens, setTokens] = useState<SlideTokens>(() =>
    JSON.parse(JSON.stringify(baseSlideTokens))
  )
  const [frame, setFrame] = useState<FrameConfig>(defaultFrameConfig)
  const containerRef = useRef<HTMLDivElement>(null)
  const scale = useSlideScale(containerRef, SLIDE_WIDTH, SLIDE_HEIGHT)

  const { footer, header, subtitleBar } = renderMasterFrame(frame, tokens)

  return (
    <main
      style={{
        display: 'grid',
        height: '100dvh',
        overflow: 'hidden',
        padding: 8,
      }}
    >
      <section
        style={{
          display: 'grid',
          gap: 8,
          gridTemplateColumns: 'minmax(0, 1fr) minmax(320px, 380px)',
          height: '100%',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <div
          ref={containerRef}
          style={{
            alignItems: 'center',
            background: editorTheme.surface,
            borderRadius: 12,
            display: 'flex',
            justifyContent: 'center',
            minHeight: 0,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: SLIDE_HEIGHT,
              transform: `scale(${scale})`,
              transformOrigin: 'center center',
              width: SLIDE_WIDTH,
            }}
          >
            <HeaderBodyFooterLayout
              slots={{
                body: <ShowcaseSlideBody tokens={tokens} />,
                footer,
                footerBorderTop: frame.footer?.borderTop,
                header,
                headerBorderBottom: frame.header?.borderBottom,
                subtitleBar,
              }}
              tokens={tokens}
            />
          </div>
        </div>

        <MasterEditorPanel
          frame={frame}
          onFrameChange={setFrame}
          onTokensChange={setTokens}
          tokens={tokens}
        />
      </section>
    </main>
  )
}
