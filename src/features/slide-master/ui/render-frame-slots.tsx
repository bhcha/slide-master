import type { SlideTokens, TextStyleToken } from '@/features/design-token/model'
import type { HeaderBodyFooterSlots } from '@/features/layout-registry/model/types'
import type { HeaderBodyFooterFrame } from '@/features/slide-master/model/types'

const toStyle = (token: TextStyleToken, color: string) => ({
  color,
  fontFamily: token.fontFamily,
  fontSize: token.fontSize,
  fontWeight: token.fontWeight,
  letterSpacing: token.letterSpacing,
  lineHeight: token.lineHeight,
  margin: 0,
})

export function renderFrameSlots(
  frame: HeaderBodyFooterFrame | undefined,
  tokens: SlideTokens
): Pick<HeaderBodyFooterSlots, 'footer' | 'header'> {
  return {
    footer: frame?.footer ? (
      <p style={toStyle(tokens.typography.caption, frame.footer.color ?? tokens.colors.textMuted)}>
        {frame.footer.text}
      </p>
    ) : null,
    header: frame?.header ? (
      <p
        style={{
          ...toStyle(
            tokens.typography.small,
            frame.header.color ?? tokens.colors.textSecondary
          ),
          textTransform: 'uppercase' as const,
        }}
      >
        {frame.header.text}
      </p>
    ) : null,
  }
}
