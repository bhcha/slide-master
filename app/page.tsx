'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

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
  const [tokens, setTokens] = useState<SlideTokens | null>(null)
  const [frame, setFrame] = useState<FrameConfig | null>(null)
  const [loaded, setLoaded] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false
    fetch('/api/config')
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return
        setTokens(data.tokens ?? JSON.parse(JSON.stringify(baseSlideTokens)))
        setFrame(data.frame ?? defaultFrameConfig)
        setLoaded(true)
      })
      .catch(() => {
        if (cancelled) return
        setTokens(JSON.parse(JSON.stringify(baseSlideTokens)))
        setFrame(defaultFrameConfig)
        setLoaded(true)
      })
    return () => { cancelled = true }
  }, [])

  const handleSave = useCallback(async () => {
    await fetch('/api/config', {
      body: JSON.stringify({ frame, tokens }),
      headers: { 'Content-Type': 'application/json' },
      method: 'PUT',
    })
  }, [frame, tokens])
  const scale = useSlideScale(containerRef, SLIDE_WIDTH, SLIDE_HEIGHT)

  const resolvedTokens = tokens ?? baseSlideTokens
  const resolvedFrame = frame ?? defaultFrameConfig
  const { footer, header, subtitleBar } = renderMasterFrame(
    resolvedFrame,
    resolvedTokens
  )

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
        className="editor-layout"
        style={{
          display: 'grid',
          gap: 8,
          height: '100%',
          minHeight: 0,
          overflow: 'hidden',
        }}
      >
        <div
          ref={containerRef}
          className="preview-container"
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
          {loaded ? (
            <div
              style={{
                height: SLIDE_HEIGHT * scale,
                overflow: 'hidden',
                width: SLIDE_WIDTH * scale,
              }}
            >
              <div
                style={{
                  height: SLIDE_HEIGHT,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  width: SLIDE_WIDTH,
                }}
              >
                <HeaderBodyFooterLayout
                  slots={{
                    body: <ShowcaseSlideBody tokens={resolvedTokens} />,
                    footer,
                    footerBorderTop: resolvedFrame.footer?.borderTop,
                    header,
                    headerBorderBottom: resolvedFrame.header?.borderBottom,
                    subtitleBar,
                  }}
                  tokens={resolvedTokens}
                />
              </div>
            </div>
          ) : (
            <p style={{ color: editorTheme.textSecondary, fontSize: 14 }}>
              Loading...
            </p>
          )}
        </div>

        {loaded && (
          <MasterEditorPanel
            frame={resolvedFrame}
            onFrameChange={setFrame}
            onSave={handleSave}
            onTokensChange={setTokens}
            tokens={resolvedTokens}
          />
        )}
      </section>
    </main>
  )
}
