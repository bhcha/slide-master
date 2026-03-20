import type { CSSProperties } from 'react'

import type { SlideTokens, TextStyleToken } from '@/features/design-token/model'
import { getBadgeMetrics } from '@/features/slide-master/model/frame-metrics'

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
  const badge = getBadgeMetrics(tokens)

  const badgeBase: CSSProperties = {
    borderRadius: radius.xl,
    color: colors.onPrimary,
    display: 'inline-block',
    fontFamily: typography.caption.fontFamily,
    fontSize: badge.fontSize,
    fontWeight: 700,
    letterSpacing: typography.caption.letterSpacing,
    padding: `${badge.paddingY}px ${badge.paddingX}px`,
    textTransform: 'uppercase',
  }

  const colorEntries = Object.entries(colors).filter(
    ([, v]) => typeof v === 'string' && v.startsWith('#')
  )

  return (
    <div
      style={{
        display: 'grid',
        gap: spacing.sectionGap,
        gridTemplateColumns: '1fr 1fr',
      }}
    >
      {/* Left: Typography */}
      <div style={{ display: 'grid', gap: spacing.stackSm, alignContent: 'start' }}>
        <h1 style={{ ...toStyle(typography.heading, colors.text), fontSize: typography.heading.fontSize * 0.75 }}>
          Heading
        </h1>
        <h2 style={{ ...toStyle(typography.subheading, colors.text), fontSize: typography.subheading.fontSize * 0.8 }}>
          Subheading
        </h2>
        <p style={toStyle(typography.body, colors.text)}>
          Body text sample
        </p>
        <p style={toStyle(typography.small, colors.textSecondary)}>
          Small — secondary
        </p>
        <p style={toStyle(typography.caption, colors.textMuted)}>
          Caption — muted
        </p>
        <pre
          style={{
            ...toStyle(typography.code, colors.onOverlay),
            background: colors.overlay,
            borderRadius: radius.md,
            margin: 0,
            padding: `${spacing.stackSm}px ${spacing.stackMd * 0.5}px`,
          }}
        >
          code block
        </pre>
      </div>

      {/* Right: Colors + Components */}
      <div style={{ display: 'grid', gap: spacing.stackMd, alignContent: 'start' }}>
        {/* Color chips */}
        <div
          style={{
            display: 'grid',
            gap: 4,
            gridTemplateColumns: 'repeat(4, 1fr)',
          }}
        >
          {colorEntries.map(([key, value]) => (
            <div
              key={key}
              style={{
                alignItems: 'center',
                display: 'grid',
                gap: 2,
                justifyItems: 'center',
              }}
            >
              <div
                style={{
                  background: value as string,
                  border: `1px solid ${colors.border}`,
                  borderRadius: radius.md * 0.5,
                  height: 24,
                  width: '100%',
                }}
              />
              <span
                style={{
                  color: colors.textMuted,
                  fontSize: 8,
                  textAlign: 'center',
                }}
              >
                {key}
              </span>
            </div>
          ))}
        </div>

        {/* Badges */}
        <div style={{ display: 'flex', gap: spacing.itemGap * 0.5 }}>
          <span style={{ ...badgeBase, background: colors.primary }}>Primary</span>
          <span style={{ ...badgeBase, background: colors.secondary }}>Secondary</span>
        </div>

        {/* Card */}
        <div
          style={{
            background: colors.surface,
            border: `1px solid ${colors.border}`,
            borderRadius: radius.lg,
            padding: spacing.stackSm,
          }}
        >
          <p style={{ ...toStyle(typography.small, colors.textSecondary) }}>
            Surface card — radius.lg
          </p>
        </div>

        {/* Radius preview */}
        <div style={{ display: 'flex', gap: spacing.itemGap * 0.5, alignItems: 'flex-end' }}>
          {([
            ['md', radius.md],
            ['lg', radius.lg],
            ['xl', radius.xl],
          ] as const).map(([label, value]) => (
            <div key={label} style={{ display: 'grid', gap: 2, justifyItems: 'center' }}>
              <div
                style={{
                  background: colors.surface,
                  border: `2px solid ${colors.secondary}`,
                  borderRadius: value,
                  height: 28,
                  width: 40,
                }}
              />
              <span style={{ color: colors.textMuted, fontSize: 8 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
