import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { TokenPreview } from '@/features/design-token/ui/TokenPreview'
import { createSlideMaster } from '@/features/slide-master/model/create-slide-master'
import { createTextSlide } from '@/features/slide-master/model/create-text-slide'
import { SlideMasterProvider } from '@/features/slide-master/ui/SlideMasterProvider'
import { SlideRenderer } from '@/features/slide-master/ui/SlideRenderer'

export default function HomePage() {
  const master = createSlideMaster()
  const slide = createTextSlide({
    body: 'body 영역은 레이아웃이 제공하는 고정 영역이며, 사용자는 직접 JSX를 넣지 않고 텍스트 설정과 콘텐츠 데이터만 전달합니다.',
    footer: 'Footer frame text',
    header: 'Header frame text',
    id: 'editor-preview-text',
    title: '슬라이드 마스터가 body 영역과 기본 텍스트 스타일을 통제합니다.',
  })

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
          alignItems: 'start',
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
            overflow: 'hidden',
            padding: 12,
          }}
        >
          <div
            style={{
              margin: '0 auto',
              width: 'min(100%, 1100px)',
            }}
          >
            <SlideMasterProvider master={master}>
              <SlideRenderer slide={slide} />
            </SlideMasterProvider>
          </div>
        </div>

        <aside
          style={{
            background: editorTheme.surface,
            border: `1px solid ${editorTheme.border}`,
            borderRadius: 24,
            display: 'grid',
            gap: 10,
            gridTemplateRows: 'auto minmax(0, 1fr)',
            minHeight: 0,
            overflow: 'hidden',
            padding: 14,
          }}
        >
          <div
            style={{
              borderBottom: `1px solid ${editorTheme.border}`,
              display: 'grid',
              gap: 8,
              paddingBottom: 12,
            }}
          >
            <p
              style={{
                color: editorTheme.textSecondary,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: '0.08em',
                margin: 0,
                textTransform: 'uppercase',
              }}
            >
              Token Panel
            </p>
            <p
              style={{
                color: editorTheme.textPrimary,
                fontSize: 14,
                lineHeight: 1.5,
                margin: 0,
              }}
            >
              한 화면에서 핵심 토큰만 요약해서 봅니다.
            </p>
          </div>

          <div
            style={{
              minHeight: 0,
              overflowY: 'auto',
            }}
          >
            <TokenPreview compact />
          </div>
        </aside>
      </section>
    </main>
  )
}
