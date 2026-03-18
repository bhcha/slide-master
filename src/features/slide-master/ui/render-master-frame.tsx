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
  item,
  defaultStyle,
  defaultColor,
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
          borderRadius: 999,
          color: '#fff',
          display: 'inline-block',
          fontSize: Math.min(defaultStyle.fontSize, 14),
          fontWeight: 700,
          letterSpacing: '0.06em',
          padding: '6px 16px',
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
  subtitleBar: React.ReactNode
} {
  const header = frame?.header
  const footer = frame?.footer

  const headerNode = header ? (
    <div
      style={{
        display: 'grid',
        gap: 8,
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
          defaultColor={tokens.colors.heading}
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
          footer.align === 'center'
            ? 'center'
            : 'space-between',
        width: '100%',
      }}
    >
      {footer.left && (
        <FrameItemView
          defaultColor={tokens.colors.muted}
          defaultStyle={tokens.typography.caption}
          item={footer.left}
          tokens={tokens}
        />
      )}
      {footer.right && (
        <FrameItemView
          defaultColor={tokens.colors.muted}
          defaultStyle={tokens.typography.caption}
          item={footer.right}
          tokens={tokens}
        />
      )}
    </div>
  ) : null

  const subtitleBar = frame?.subtitleBar ? (
    <div
      style={{
        background: 'rgba(0, 0, 0, 0.75)',
        borderRadius: tokens.radius.md,
        color: '#fff',
        fontFamily: tokens.typography.body.fontFamily,
        fontSize: tokens.typography.body.fontSize * 0.7,
        fontWeight: 600,
        margin: `0 ${tokens.spacing.pageX}px`,
        padding: '12px 24px',
        textAlign: 'center',
      }}
    >
      {frame.subtitleBar.text}
    </div>
  ) : null

  return { footer: footerNode, header: headerNode, subtitleBar }
}
