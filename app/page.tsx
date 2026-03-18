'use client'

import { useState } from 'react'

import { baseSlideTokens, type SlideTokens } from '@/features/design-token/model'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { MasterEditorPanel } from '@/features/design-token/ui/MasterEditorPanel'
import { HeaderBodyFooterLayout } from '@/features/layout-registry/ui/HeaderBodyFooter/HeaderBodyFooterLayout'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import { ShowcaseSlideBody } from '@/features/slide-master/ui/ShowcaseSlideBody'

const defaultFrame: FrameConfig = {
  footer: {
    align: 'left',
    left: { text: 'Slide Master' },
    right: { text: 'Token Showcase' },
  },
  header: {
    align: 'center',
    tag: { text: 'PREVIEW', variant: 'badge' },
    title: { text: '슬라이드 마스터 프리뷰' },
    subtitle: { text: '토큰이 적용된 실시간 미리보기' },
  },
}

export default function HomePage() {
  const [tokens, setTokens] = useState<SlideTokens>({
    ...baseSlideTokens,
    colors: { ...baseSlideTokens.colors },
    radius: { ...baseSlideTokens.radius },
    spacing: { ...baseSlideTokens.spacing },
    typography: {
      body: { ...baseSlideTokens.typography.body },
      caption: { ...baseSlideTokens.typography.caption },
      code: { ...baseSlideTokens.typography.code },
      heading: { ...baseSlideTokens.typography.heading },
      small: { ...baseSlideTokens.typography.small },
      subheading: { ...baseSlideTokens.typography.subheading },
    },
  })
  const [frame, setFrame] = useState<FrameConfig>(defaultFrame)

  const { footer, header, subtitleBar } = renderMasterFrame(frame, tokens)

  return (
    <main
      style={{
        display: 'grid',
        gap: 12,
        height: '100vh',
        overflow: 'hidden',
        padding: 16,
      }}
    >
      <section
        style={{
          display: 'grid',
          gap: 16,
          gridTemplateColumns: 'minmax(0, 1fr) 380px',
          height: '100%',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: editorTheme.surface,
            border: `1px solid ${editorTheme.border}`,
            borderRadius: 24,
            display: 'grid',
            minHeight: 0,
            overflow: 'auto',
            padding: 12,
          }}
        >
          <div
            style={{
              margin: '0 auto',
              width: 'min(100%, 1100px)',
            }}
          >
            <HeaderBodyFooterLayout
              slots={{
                body: <ShowcaseSlideBody tokens={tokens} />,
                footer,
                header,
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
