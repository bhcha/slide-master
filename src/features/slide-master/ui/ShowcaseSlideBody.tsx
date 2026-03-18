import type { CSSProperties } from 'react'

import type { SlideTokens, TextStyleToken } from '@/features/design-token/model'

const toStyle = (token: TextStyleToken, color: string): CSSProperties => ({
  color,
  fontFamily: token.fontFamily,
  fontSize: token.fontSize,
  fontWeight: token.fontWeight,
  letterSpacing: token.letterSpacing,
  lineHeight: token.lineHeight,
  margin: 0,
})

type ShowcaseSlideBodyProps = {
  tokens: SlideTokens
}

export function ShowcaseSlideBody({ tokens }: ShowcaseSlideBodyProps) {
  const { colors, radius, spacing, typography } = tokens

  const badgeBase: CSSProperties = {
    borderRadius: radius.xl,
    color: colors.onPrimary,
    display: 'inline-block',
    fontFamily: typography.caption.fontFamily,
    fontSize: typography.caption.fontSize * 0.78,
    fontWeight: 700,
    letterSpacing: typography.caption.letterSpacing,
    padding: `${spacing.stackSm * 0.5}px ${spacing.stackMd * 0.67}px`,
    textTransform: 'uppercase',
  }

  return (
    <div style={{ display: 'grid', gap: spacing.sectionGap }}>
      {/* Typography showcase */}
      <div style={{ display: 'grid', gap: spacing.stackSm }}>
        <h1 style={toStyle(typography.heading, colors.text)}>Heading</h1>
        <h2 style={toStyle(typography.subheading, colors.text)}>Subheading</h2>
        <p style={toStyle(typography.body, colors.text)}>
          body — 본문 텍스트 샘플입니다.
        </p>
        <p style={toStyle(typography.small, colors.textSecondary)}>
          small — 보조 텍스트 (textSecondary)
        </p>
        <p style={toStyle(typography.caption, colors.textMuted)}>
          caption — 캡션 텍스트 (textMuted)
        </p>
      </div>

      {/* Primary + Secondary badges */}
      <div style={{ display: 'flex', gap: spacing.itemGap }}>
        <span style={{ ...badgeBase, background: colors.primary }}>
          Primary
        </span>
        <span style={{ ...badgeBase, background: colors.secondary }}>
          Secondary
        </span>
      </div>

      {/* Surface card */}
      <div
        style={{
          background: colors.surface,
          border: `1px solid ${colors.border}`,
          borderRadius: radius.lg,
          display: 'grid',
          gap: spacing.stackSm,
          padding: spacing.stackMd,
        }}
      >
        <p style={toStyle(typography.subheading, colors.primary)}>
          Surface Card
        </p>
        <p style={toStyle(typography.body, colors.text)}>
          surface + border + radius.lg
        </p>
      </div>

      {/* Code block */}
      <pre
        style={{
          ...toStyle(typography.code, colors.onOverlay),
          background: colors.overlay,
          borderRadius: radius.md,
          margin: 0,
          padding: spacing.stackMd,
        }}
      >
        {`const master = createSlideMaster()`}
      </pre>

      {/* Overlay bar preview */}
      <div
        style={{
          background: colors.overlay,
          borderRadius: radius.md,
          color: colors.onOverlay,
          fontFamily: typography.body.fontFamily,
          fontSize: typography.caption.fontSize,
          fontWeight: typography.body.fontWeight + 100,
          padding: `${spacing.stackSm}px ${spacing.stackMd}px`,
          textAlign: 'center',
        }}
      >
        overlay — 자막 바 미리보기
      </div>

      {/* Spacing & Radius */}
      <div
        style={{
          display: 'grid',
          gap: spacing.stackMd,
          gridTemplateColumns: '1fr 1fr',
        }}
      >
        <div style={{ display: 'grid', gap: spacing.stackSm }}>
          <p
            style={{
              ...toStyle(typography.small, colors.textSecondary),
              fontWeight: 700,
              letterSpacing: typography.caption.letterSpacing,
              textTransform: 'uppercase',
            }}
          >
            Spacing
          </p>
          <div
            style={{
              alignItems: 'flex-end',
              display: 'flex',
              gap: spacing.itemGap,
            }}
          >
            {(
              [
                ['sm', spacing.stackSm],
                ['md', spacing.stackMd],
                ['lg', spacing.stackLg],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                style={{
                  alignItems: 'center',
                  display: 'grid',
                  gap: spacing.stackSm * 0.33,
                  justifyItems: 'center',
                }}
              >
                <div
                  style={{
                    background: colors.primary,
                    borderRadius: radius.md * 0.33,
                    height: value,
                    width: value,
                  }}
                />
                <span style={toStyle(typography.caption, colors.textMuted)}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gap: spacing.stackSm }}>
          <p
            style={{
              ...toStyle(typography.small, colors.textSecondary),
              fontWeight: 700,
              letterSpacing: typography.caption.letterSpacing,
              textTransform: 'uppercase',
            }}
          >
            Radius
          </p>
          <div
            style={{
              alignItems: 'flex-end',
              display: 'flex',
              gap: spacing.itemGap,
            }}
          >
            {(
              [
                ['md', radius.md],
                ['lg', radius.lg],
                ['xl', radius.xl],
              ] as const
            ).map(([label, value]) => (
              <div
                key={label}
                style={{
                  alignItems: 'center',
                  display: 'grid',
                  gap: spacing.stackSm * 0.33,
                  justifyItems: 'center',
                }}
              >
                <div
                  style={{
                    background: colors.surface,
                    border: `2px solid ${colors.secondary}`,
                    borderRadius: value,
                    height: spacing.stackLg * 1.5,
                    width: spacing.stackLg * 2,
                  }}
                />
                <span style={toStyle(typography.caption, colors.textMuted)}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
