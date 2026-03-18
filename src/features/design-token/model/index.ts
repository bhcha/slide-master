import { colors } from './colors'
import { radius } from './radius'
import { spacing } from './spacing'
import { typography } from './typography'

export type SlideTokens = {
  colors: {
    background: string
    border: string
    onOverlay: string
    onPrimary: string
    overlay: string
    primary: string
    secondary: string
    surface: string
    text: string
    textMuted: string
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
    body: TextStyleToken
    caption: TextStyleToken
    code: TextStyleToken
    heading: TextStyleToken
    small: TextStyleToken
    subheading: TextStyleToken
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
