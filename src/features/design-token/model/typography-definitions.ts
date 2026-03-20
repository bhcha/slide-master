import type { TextStyleToken } from './index'

export type TypographyRole = 'body' | 'caption' | 'code' | 'heading' | 'small' | 'subheading'

export type TypographyRoleDefinition = {
  colorVar: string
  defaultToken: TextStyleToken
  label: string
  role: TypographyRole
  selector: string
}

export const TYPOGRAPHY_ROLE_DEFINITIONS: TypographyRoleDefinition[] = [
  {
    colorVar: '--slide-color-text',
    defaultToken: {
      fontFamily: 'Pretendard',
      fontSize: 56,
      fontWeight: 800,
      letterSpacing: '-0.05em',
      lineHeight: 1.08,
    },
    label: 'Heading',
    role: 'heading',
    selector: '.slide h1, .slide .heading',
  },
  {
    colorVar: '--slide-color-text',
    defaultToken: {
      fontFamily: 'Pretendard',
      fontSize: 40,
      fontWeight: 700,
      letterSpacing: '-0.04em',
      lineHeight: 1.12,
    },
    label: 'Subheading',
    role: 'subheading',
    selector: '.slide h2, .slide .subheading',
  },
  {
    colorVar: '--slide-color-text',
    defaultToken: {
      fontFamily: 'Pretendard',
      fontSize: 28,
      fontWeight: 500,
      letterSpacing: '-0.02em',
      lineHeight: 1.5,
    },
    label: 'Body',
    role: 'body',
    selector: '.slide p, .slide .body',
  },
  {
    colorVar: '--slide-color-text-secondary',
    defaultToken: {
      fontFamily: 'Pretendard',
      fontSize: 16,
      fontWeight: 500,
      letterSpacing: '-0.01em',
      lineHeight: 1.5,
    },
    label: 'Small',
    role: 'small',
    selector: '.slide small, .slide .small',
  },
  {
    colorVar: '--slide-color-text-muted',
    defaultToken: {
      fontFamily: 'Pretendard',
      fontSize: 18,
      fontWeight: 500,
      letterSpacing: '-0.01em',
      lineHeight: 1.4,
    },
    label: 'Caption',
    role: 'caption',
    selector: '.slide .caption, .slide-header p, .slide-footer p',
  },
  {
    colorVar: '--slide-color-on-overlay',
    defaultToken: {
      fontFamily: 'JetBrains Mono',
      fontSize: 18,
      fontWeight: 500,
      letterSpacing: '-0.02em',
      lineHeight: 1.6,
    },
    label: 'Code',
    role: 'code',
    selector: '.slide code, .slide pre, .slide .code',
  },
]

export const TYPOGRAPHY_ROLE_ORDER = TYPOGRAPHY_ROLE_DEFINITIONS.map((definition) => definition.role)
