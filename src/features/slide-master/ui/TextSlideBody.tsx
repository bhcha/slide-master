import type { CSSProperties } from 'react'

import type { SlideTokens, TextStyleToken } from '@/features/design-token/model'
import type { TextSlideDefinition } from '@/features/slide-master/model/types'

const getTextStyle = (
  token: TextStyleToken,
  color: string
): CSSProperties => ({
  color,
  fontFamily: token.fontFamily,
  fontSize: token.fontSize,
  fontWeight: token.fontWeight,
  letterSpacing: token.letterSpacing,
  lineHeight: token.lineHeight,
  margin: 0,
})

type TextSlideBodyProps = {
  slide: TextSlideDefinition
  tokens: SlideTokens
}

export function TextSlideBody({ slide, tokens }: TextSlideBodyProps) {
  return (
    <div
      style={{
        display: 'grid',
        gap: tokens.spacing.stackMd,
      }}
    >
      <h1
        style={getTextStyle(
          tokens.typography.headings.h1,
          tokens.colors.heading
        )}
      >
        {slide.content.title}
      </h1>
      <p
        style={getTextStyle(
          tokens.typography.body.lg,
          tokens.colors.foreground
        )}
      >
        {slide.content.body}
      </p>
    </div>
  )
}
