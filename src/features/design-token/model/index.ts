import { colors } from './colors'
import { radius } from './radius'
import { spacing } from './spacing'
import { typography } from './typography'

export type SlideTokens = {
  colors: {
    accent: string
    background: string
    foreground: string
    heading: string
    muted: string
    panel: string
    panelBorder: string
    textSecondary: string
  }
  radius: {
    lg: number
    md: number
    xl: number
  }
  spacing: {
    footerHeight: number
    headerHeight: number
    itemGap: number
    pageX: number
    pageY: number
    sectionGap: number
    stackLg: number
    stackMd: number
    stackSm: number
  }
  typography: {
    body: {
      lg: TextStyleToken
      md: TextStyleToken
      sm: TextStyleToken
    }
    caption: TextStyleToken
    code: TextStyleToken
    headings: {
      h1: TextStyleToken
      h2: TextStyleToken
      h3: TextStyleToken
      h4: TextStyleToken
      h5: TextStyleToken
      h6: TextStyleToken
    }
  }
}

export type TextStyleToken = {
  fontFamily: string
  fontSize: number
  fontWeight: number
  letterSpacing: string
  lineHeight: number
}

export const baseSlideTokens: SlideTokens = {
  colors,
  radius,
  spacing,
  typography,
}

export { colors, radius, spacing, typography }
