import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { TokenPanel } from '@/features/design-token/ui/TokenPanel'
import { HeaderBodyFooterLayout } from '@/features/layout-registry/ui/HeaderBodyFooter/HeaderBodyFooterLayout'
import { createSlideMaster } from '@/features/slide-master/model/create-slide-master'
import { renderFrameSlots } from '@/features/slide-master/ui/render-frame-slots'
import { ShowcaseSlideBody } from '@/features/slide-master/ui/ShowcaseSlideBody'

export default function HomePage() {
  const master = createSlideMaster()
  const { tokens } = master

  const frame = {
    footer: { text: 'Slide Master — Token Showcase' },
    header: { text: 'Design Token Preview' },
  }
  const { footer, header } = renderFrameSlots(frame, tokens)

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
          gridTemplateColumns: 'minmax(0, 1fr) 360px',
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
              }}
              tokens={tokens}
            />
          </div>
        </div>

        <TokenPanel />
      </section>
    </main>
  )
}
