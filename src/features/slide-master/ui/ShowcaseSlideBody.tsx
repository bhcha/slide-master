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

  return (
    <div style={{ display: 'grid', gap: spacing.sectionGap }}>
      {/* Headings */}
      <div style={{ display: 'grid', gap: spacing.stackSm }}>
        <h1 style={toStyle(typography.headings.h1, colors.heading)}>
          Heading h1
        </h1>
        <h2 style={toStyle(typography.headings.h2, colors.heading)}>
          Heading h2
        </h2>
        <h3 style={toStyle(typography.headings.h3, colors.heading)}>
          Heading h3
        </h3>
      </div>

      {/* Body text */}
      <div style={{ display: 'grid', gap: spacing.stackSm }}>
        <p style={toStyle(typography.body.lg, colors.foreground)}>
          body.lg — 본문 큰 텍스트 샘플입니다. 슬라이드 마스터 토큰이 적용됩니다.
        </p>
        <p style={toStyle(typography.body.md, colors.foreground)}>
          body.md — 본문 중간 텍스트 샘플입니다.
        </p>
        <p style={toStyle(typography.body.sm, colors.textSecondary)}>
          body.sm — 본문 작은 텍스트 샘플입니다.
        </p>
      </div>

      {/* Accent card with radius */}
      <div
        style={{
          background: colors.panel,
          border: `1px solid ${colors.panelBorder}`,
          borderRadius: radius.lg,
          display: 'grid',
          gap: spacing.stackSm,
          padding: spacing.stackMd,
        }}
      >
        <p
          style={{
            ...toStyle(typography.headings.h5, colors.accent),
          }}
        >
          Accent Card — radius.lg
        </p>
        <p style={toStyle(typography.body.md, colors.foreground)}>
          패널 배경(panel)과 테두리(panelBorder) 토큰이 적용된 카드입니다.
        </p>
      </div>

      {/* Caption & Code */}
      <div style={{ display: 'grid', gap: spacing.stackSm }}>
        <p style={toStyle(typography.caption, colors.muted)}>
          caption — 보조 텍스트 샘플 (muted color)
        </p>
        <pre
          style={{
            ...toStyle(typography.code, colors.panel),
            background: colors.heading,
            borderRadius: radius.md,
            margin: 0,
            padding: spacing.stackMd,
          }}
        >
          {`code — const token = slideTokens.typography.code`}
        </pre>
      </div>

      {/* Spacing & Radius visual */}
      <div style={{ display: 'grid', gap: spacing.stackSm }}>
        <p
          style={{
            ...toStyle(typography.body.sm, colors.textSecondary),
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Spacing Scale
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: spacing.itemGap }}>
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
                gap: 4,
                justifyItems: 'center',
              }}
            >
              <div
                style={{
                  background: colors.accent,
                  borderRadius: 4,
                  height: value,
                  width: value,
                }}
              />
              <span style={toStyle(typography.caption, colors.muted)}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Radius visual */}
      <div style={{ display: 'grid', gap: spacing.stackSm }}>
        <p
          style={{
            ...toStyle(typography.body.sm, colors.textSecondary),
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Radius Scale
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: spacing.itemGap }}>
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
                gap: 4,
                justifyItems: 'center',
              }}
            >
              <div
                style={{
                  background: colors.panel,
                  border: `2px solid ${colors.accent}`,
                  borderRadius: value,
                  height: 48,
                  width: 64,
                }}
              />
              <span style={toStyle(typography.caption, colors.muted)}>
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
