import type { CSSProperties } from 'react'

import type { SlideTokens, TextStyleToken } from '@/features/design-token/model'
import type { HeaderBodyFooterSlots } from '@/features/layout-registry/model/types'
import type {
  FrameConfig,
  FrameItem,
} from '@/features/slide-master/model/types'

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

  if (item.variant === 'badge') {
    return (
      <span
        style={{
          background: tokens.colors.primary,
          borderRadius: tokens.radius.xl,
          color: tokens.colors.onPrimary,
          display: 'inline-block',
          fontFamily: tokens.typography.caption.fontFamily,
          fontSize: tokens.typography.caption.fontSize * 0.78,
          fontWeight: 700,
          letterSpacing: tokens.typography.caption.letterSpacing,
          padding: `${tokens.spacing.stackSm * 0.5}px ${tokens.spacing.stackMd * 0.67}px`,
          textTransform: 'uppercase',
        }}
      >
        {item.text}
      </span>
    )
  }

  return <span style={toStyle(defaultStyle, color)}>{item.text}</span>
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
      {header.tag && (
        <FrameItemView
          defaultColor={tokens.colors.textSecondary}
          defaultStyle={tokens.typography.small}
          item={header.tag}
          tokens={tokens}
        />
      )}
      {header.title && (
        <FrameItemView
          defaultColor={tokens.colors.text}
          defaultStyle={tokens.typography.heading}
          item={header.title}
          tokens={tokens}
        />
      )}
      {header.subtitle && (
        <FrameItemView
          defaultColor={tokens.colors.textSecondary}
          defaultStyle={tokens.typography.body}
          item={header.subtitle}
          tokens={tokens}
        />
      )}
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
      {footer.left && (
        <FrameItemView
          defaultColor={tokens.colors.textMuted}
          defaultStyle={tokens.typography.caption}
          item={footer.left}
          tokens={tokens}
        />
      )}
      {footer.right && (
        <FrameItemView
          defaultColor={tokens.colors.textMuted}
          defaultStyle={tokens.typography.caption}
          item={footer.right}
          tokens={tokens}
        />
      )}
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
        fontWeight: tokens.typography.body.fontWeight + 100,
        padding: `${tokens.spacing.stackSm}px ${tokens.spacing.stackMd}px`,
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
