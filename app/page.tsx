export default function HomePage() {
  return (
    <main
      style={{
        display: 'grid',
        gap: 16,
        minHeight: '100vh',
        padding: 48,
      }}
    >
      <section>
        <p
          style={{
            color: '#667085',
            fontSize: 14,
            fontWeight: 700,
            letterSpacing: '0.08em',
            margin: 0,
            textTransform: 'uppercase',
          }}
        >
          Remotion Slide Master
        </p>
        <h1
          style={{
            fontSize: 40,
            lineHeight: 1.15,
            margin: '12px 0 0',
          }}
        >
          슬라이드 마스터와 디자인 토큰 시스템을 위한 프로젝트 시작점
        </h1>
      </section>

      <section
        style={{
          background: '#fff',
          border: '1px solid #e7ded6',
          borderRadius: 20,
          maxWidth: 720,
          padding: 24,
        }}
      >
        <p style={{ margin: 0 }}>
          현재는 프로젝트 골격만 준비된 상태입니다. 다음 단계는
          `HeaderBodyFooterLayout`, `SlideMasterProvider`, `design-token`
          feature를 구현하는 것입니다.
        </p>
      </section>
    </main>
  )
}

