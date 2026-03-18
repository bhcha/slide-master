import { type SlideTokens, type TextStyleToken, baseSlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'

// --- helpers ---

const camelToKebab = (s: string) =>
  s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)

const flattenObject = (
  obj: Record<string, unknown>,
  prefix: string
): Array<[string, string]> => {
  const result: Array<[string, string]> = []

  for (const [key, value] of Object.entries(obj)) {
    const varName = `${prefix}-${camelToKebab(key)}`

    if (typeof value === 'object' && value !== null) {
      result.push(...flattenObject(value as Record<string, unknown>, varName))
    } else if (typeof value === 'number') {
      result.push([varName, `${value}px`])
    } else {
      result.push([varName, String(value)])
    }
  }

  return result
}

// --- CSS variables ---

const buildCssVariables = (tokens: SlideTokens): string => {
  const { colors, radius, spacing, typography } = tokens
  const vars = [
    ...flattenObject(colors, '--slide-color'),
    ...flattenObject(radius, '--slide-radius'),
    ...flattenObject(spacing, '--slide-spacing'),
    // badge/subtitle 파생값도 CSS 변수로 선언
    ['--slide-badge-font-size', `${typography.caption.fontSize * 0.78}px`],
    ['--slide-badge-padding-y', `${spacing.stackSm * 0.5}px`],
    ['--slide-badge-padding-x', `${spacing.stackMd * 0.67}px`],
    ['--slide-subtitle-padding-y', `${spacing.stackSm}px`],
    ['--slide-subtitle-padding-x', `${spacing.stackMd}px`],
  ]

  for (const [role, token] of Object.entries(typography)) {
    const t = token as TextStyleToken
    const prefix = `--slide-font-${role}`
    vars.push(
      [`${prefix}-family`, `'${t.fontFamily}'`],
      [`${prefix}-size`, `${t.fontSize}px`],
      [`${prefix}-weight`, `${t.fontWeight}`],
      [`${prefix}-letter-spacing`, t.letterSpacing],
      [`${prefix}-line-height`, `${t.lineHeight}`]
    )
  }

  const lines = vars.map(([name, value]) => `  ${name}: ${value};`)
  return `:root {\n${lines.join('\n')}\n}`
}

// --- layout CSS ---

const v = (name: string) => `var(${name})`

const buildLayoutCss = (frame?: FrameConfig): string => {
  const headerBorder =
    frame?.header?.borderBottom === false
      ? 'none'
      : `1px solid ${v('--slide-color-border')}`
  const footerBorder =
    frame?.footer?.borderTop === false
      ? 'none'
      : `1px solid ${v('--slide-color-border')}`
  const headerAlign =
    frame?.header?.align === 'left' ? 'start' : 'center'
  const footerJustify =
    frame?.footer?.align === 'center' ? 'center' : 'space-between'

  return `
.slide {
  display: grid;
  grid-template-rows: ${v('--slide-spacing-header-height')} minmax(0, 1fr) ${v('--slide-spacing-footer-height')};
  padding-left: ${v('--slide-spacing-page-x')};
  padding-right: ${v('--slide-spacing-page-x')};
  background: ${v('--slide-color-background')};
  color: ${v('--slide-color-text')};
  border: 1px solid ${v('--slide-color-border')};
  border-radius: ${v('--slide-radius-xl')};
  overflow: hidden;
  box-sizing: border-box;
}

.slide-header {
  display: grid;
  gap: ${v('--slide-spacing-item-gap')};
  align-content: center;
  justify-items: ${headerAlign};
  text-align: ${headerAlign === 'start' ? 'left' : 'center'};
  border-bottom: ${headerBorder};
  padding-top: ${v('--slide-spacing-page-y')};
  padding-bottom: ${v('--slide-spacing-section-gap')};
  min-height: 0;
}

.slide-body {
  display: grid;
  gap: ${v('--slide-spacing-section-gap')};
  align-content: start;
  padding-top: ${v('--slide-spacing-section-gap')};
  padding-bottom: ${v('--slide-spacing-section-gap')};
  min-height: 0;
  overflow: hidden;
}

.slide-footer {
  display: flex;
  align-items: center;
  justify-content: ${footerJustify};
  border-top: ${footerBorder};
  padding-top: ${v('--slide-spacing-item-gap')};
  padding-bottom: ${v('--slide-spacing-page-y')};
  min-height: 0;
}

.slide-subtitle-bar {
  background: ${v('--slide-color-overlay')};
  color: ${v('--slide-color-on-overlay')};
  border-radius: ${v('--slide-radius-md')};
  font-family: ${v('--slide-font-body-family')};
  font-size: ${v('--slide-font-caption-size')};
  font-weight: calc(${v('--slide-font-body-weight')} + 100);
  padding: ${v('--slide-subtitle-padding-y')} ${v('--slide-subtitle-padding-x')};
  text-align: center;
}

.slide .badge {
  background: ${v('--slide-color-primary')};
  color: ${v('--slide-color-on-primary')};
  border-radius: ${v('--slide-radius-xl')};
  font-family: ${v('--slide-font-caption-family')};
  font-size: ${v('--slide-badge-font-size')};
  font-weight: 700;
  letter-spacing: ${v('--slide-font-caption-letter-spacing')};
  padding: ${v('--slide-badge-padding-y')} ${v('--slide-badge-padding-x')};
  text-transform: uppercase;
  display: inline-block;
}

.slide .badge--secondary {
  background: ${v('--slide-color-secondary')};
}

.slide .card {
  background: ${v('--slide-color-surface')};
  border: 1px solid ${v('--slide-color-border')};
  border-radius: ${v('--slide-radius-lg')};
  padding: ${v('--slide-spacing-stack-md')};
}`.trim()
}

// --- typography CSS ---

const buildTypographyRule = (
  selector: string,
  role: string,
  colorVar: string
): string => {
  const prefix = `--slide-font-${role}`
  return `
${selector} {
  font-family: ${v(`${prefix}-family`)};
  font-size: ${v(`${prefix}-size`)};
  font-weight: ${v(`${prefix}-weight`)};
  letter-spacing: ${v(`${prefix}-letter-spacing`)};
  line-height: ${v(`${prefix}-line-height`)};
  color: ${v(colorVar)};
  margin: 0;
}`.trim()
}

const buildTypographyCss = (): string => {
  const rules = [
    buildTypographyRule('.slide h1, .slide .heading', 'heading', '--slide-color-text'),
    buildTypographyRule('.slide h2, .slide .subheading', 'subheading', '--slide-color-text'),
    buildTypographyRule('.slide p, .slide .body', 'body', '--slide-color-text'),
    buildTypographyRule('.slide small, .slide .small', 'small', '--slide-color-text-secondary'),
    buildTypographyRule('.slide .caption, .slide-header p, .slide-footer p', 'caption', '--slide-color-text-muted'),
    buildTypographyRule('.slide code, .slide pre, .slide .code', 'code', '--slide-color-on-overlay'),
    `
.slide code, .slide pre {
  background: ${v('--slide-color-overlay')};
  border-radius: ${v('--slide-radius-md')};
  padding: ${v('--slide-spacing-stack-md')};
}`.trim(),
  ]
  return rules.join('\n\n')
}

// --- public API ---

export type ExportOptions = {
  frame?: FrameConfig
  tokens?: SlideTokens
}

export const exportTokensAsCssVariables = (
  tokens: SlideTokens = baseSlideTokens
): string => {
  return buildCssVariables(tokens)
}

export const exportSlideStylesheet = (
  options: ExportOptions = {}
): string => {
  const tokens = options.tokens ?? baseSlideTokens
  return [
    '/* === Slide Master Tokens === */',
    buildCssVariables(tokens),
    '',
    '/* === Layout Structure === */',
    buildLayoutCss(options.frame),
    '',
    '/* === Typography Rules === */',
    buildTypographyCss(),
  ].join('\n\n')
}
