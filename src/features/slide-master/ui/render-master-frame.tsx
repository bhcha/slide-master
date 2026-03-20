import type { CSSProperties } from 'react'

import type { SlideTokens, TextStyleToken } from '@/features/design-token/model'
import type { HeaderBodyFooterSlots } from '@/features/layout-registry/model/types'
import { getBadgeMetrics, getNarrationMetrics } from '@/features/slide-master/model/frame-metrics'
import type {
  FrameConfig,
  FrameItem,
} from '@/features/slide-master/model/types'

const HEADER_ITEM_DEFINITIONS: Array<{
  color: (tokens: SlideTokens) => string
  getItem: (frame: NonNullable<FrameConfig['header']>) => FrameItem | undefined
  style: (tokens: SlideTokens) => TextStyleToken
}> = [
  {
    color: (tokens) => tokens.colors.textSecondary,
    getItem: (header) => header.tag,
    style: (tokens) => tokens.typography.small,
  },
  {
    color: (tokens) => tokens.colors.text,
    getItem: (header) => header.title,
    style: (tokens) => tokens.typography.heading,
  },
  {
    color: (tokens) => tokens.colors.textSecondary,
    getItem: (header) => header.subtitle,
    style: (tokens) => tokens.typography.body,
  },
]

const FOOTER_ITEM_DEFINITIONS: Array<{
  color: (tokens: SlideTokens) => string
  getItem: (frame: NonNullable<FrameConfig['footer']>) => FrameItem | undefined
  style: (tokens: SlideTokens) => TextStyleToken
}> = [
  {
    color: (tokens) => tokens.colors.textMuted,
    getItem: (footer) => footer.left,
    style: (tokens) => tokens.typography.caption,
  },
  {
    color: (tokens) => tokens.colors.textMuted,
    getItem: (footer) => footer.right,
    style: (tokens) => tokens.typography.caption,
  },
]

const toStyle = (token: TextStyleToken, color: string): CSSProperties => ({
  color,
  fontFamily: token.fontFamily,
  fontSize: token.fontSize,
  fontWeight: token.fontWeight,
  letterSpacing: token.letterSpacing,
  lineHeight: token.lineHeight,
  margin: 0,
})

function FrameItemView({
  defaultColor,
  defaultStyle,
  item,
  tokens,
}: {
  defaultColor: string
  defaultStyle: TextStyleToken
  item: FrameItem
  tokens: SlideTokens
}) {
  const color = item.color ?? defaultColor
  const badge = getBadgeMetrics(tokens)

  if (item.variant === 'badge') {
    return (
      <span
        style={{
          background: tokens.colors.primary,
          borderRadius: tokens.radius.xl,
          color: tokens.colors.onPrimary,
          display: 'inline-block',
          fontFamily: tokens.typography.caption.fontFamily,
          fontSize: badge.fontSize,
          fontWeight: 700,
          letterSpacing: tokens.typography.caption.letterSpacing,
          padding: `${badge.paddingY}px ${badge.paddingX}px`,
          textTransform: 'uppercase',
        }}
      >
        {item.text}
      </span>
    )
  }

  return <span style={toStyle(defaultStyle, color)}>{item.text}</span>
}

function renderFrameItems<TSection extends object>(
  definitions: Array<{
    color: (tokens: SlideTokens) => string
    getItem: (section: TSection) => FrameItem | undefined
    style: (tokens: SlideTokens) => TextStyleToken
  }>,
  section: TSection,
  tokens: SlideTokens
) {
  return definitions.map((definition, index) => {
    const item = definition.getItem(section)
    if (!item) return null

    return (
      <FrameItemView
        defaultColor={definition.color(tokens)}
        defaultStyle={definition.style(tokens)}
        item={item}
        key={index}
        tokens={tokens}
      />
    )
  })
}

export function renderMasterFrame(
  frame: FrameConfig | undefined,
  tokens: SlideTokens
): Pick<HeaderBodyFooterSlots, 'footer' | 'header'> & {
  narrationBar: React.ReactNode
  tag: React.ReactNode
} {
  const header = frame?.header
  const footer = frame?.footer

  const headerNode = header ? (
    <div
      style={{
        display: 'grid',
        gap: tokens.spacing.stackSm * 0.67,
        justifyItems: header.align === 'left' ? 'start' : 'center',
        textAlign: header.align === 'left' ? 'left' : 'center',
      }}
    >
      {renderFrameItems(HEADER_ITEM_DEFINITIONS, header, tokens)}
    </div>
  ) : null

  const footerNode = footer ? (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        justifyContent:
          footer.align === 'center' ? 'center' : 'space-between',
        width: '100%',
      }}
    >
      {renderFrameItems(FOOTER_ITEM_DEFINITIONS, footer, tokens)}
    </div>
  ) : null

  const narrationBar = frame?.narrationBar ? (
    <div
      style={{
        background: tokens.colors.overlay,
        borderRadius: tokens.radius.md,
        color: tokens.colors.onOverlay,
        fontFamily: tokens.typography.body.fontFamily,
        fontSize: tokens.typography.caption.fontSize,
        fontWeight: getNarrationMetrics(tokens).fontWeight,
        padding: `${getNarrationMetrics(tokens).paddingY}px ${getNarrationMetrics(tokens).paddingX}px`,
        textAlign: 'center',
      }}
    >
      {frame.narrationBar.text}
    </div>
  ) : null

  const tagNode = header?.tag ? (
    <FrameItemView
      defaultColor={tokens.colors.textSecondary}
      defaultStyle={tokens.typography.small}
      item={header.tag}
      tokens={tokens}
    />
  ) : null

  return { footer: footerNode, header: headerNode, narrationBar, tag: tagNode }
}
