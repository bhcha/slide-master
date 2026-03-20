import { type SlideTokens, type TextStyleToken, baseSlideTokens } from '@/features/design-token/model'
import { deepMerge } from '@/features/design-token/model/deep-merge'
import { getAllLayouts } from '@/features/layout-registry/model/registry'
import { FRAME_METRICS, getBadgeMetrics, getNarrationMetrics } from '@/features/slide-master/model/frame-metrics'
import type { FrameConfig, MasterConfig } from '@/features/slide-master/model/types'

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
  const badge = getBadgeMetrics(tokens)
  const narration = getNarrationMetrics(tokens)
  const vars = [
    ...flattenObject(colors, '--slide-color'),
    ...flattenObject(radius, '--slide-radius'),
    ...flattenObject(spacing, '--slide-spacing'),
    ['--slide-badge-font-size', `${badge.fontSize}px`],
    ['--slide-badge-padding-y', `${badge.paddingY}px`],
    ['--slide-badge-padding-x', `${badge.paddingX}px`],
    ['--slide-narration-padding-y', `${narration.paddingY}px`],
    ['--slide-narration-padding-x', `${narration.paddingX}px`],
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

// --- font CSS ---

const collectFontFamilies = (tokens: SlideTokens): string[] => {
  const families = new Set<string>()
  for (const token of Object.values(tokens.typography)) {
    const t = token as TextStyleToken
    families.add(t.fontFamily)
  }
  return [...families]
}

const buildFontCss = (tokens: SlideTokens): string => {
  const families = collectFontFamilies(tokens)

  const googleFamilies = families
    .map((f) => `family=${f.replace(/\s+/g, '+')}:wght@400;500;600;700;800`)
    .join('&')

  return `@import url('https://fonts.googleapis.com/css2?${googleFamilies}&display=swap');`
}

// --- layout CSS ---

const v = (name: string) => `var(${name})`

const buildCoreCss = (frame?: FrameConfig): string => {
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
[class^="layout-"] {
  width: 100%;
  height: 100%;
}

.slide {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-rows: auto 1fr auto;
  padding-left: ${v('--slide-spacing-page-x')};
  padding-right: ${v('--slide-spacing-page-x')};
  background: ${v('--slide-color-background')};
  color: ${v('--slide-color-text')};
  border: 1px solid ${v('--slide-color-border')};
  border-radius: ${v('--slide-radius-xl')};
  overflow: hidden;
  box-sizing: border-box;
  position: relative;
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
  min-height: ${v('--slide-spacing-header-height')};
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
  min-height: ${v('--slide-spacing-footer-height')};
}

.slide-narration-wrap {
  position: absolute;
  top: ${FRAME_METRICS.previewNarrationTop};
  left: ${v('--slide-spacing-page-x')};
  right: ${v('--slide-spacing-page-x')};
  display: flex;
  justify-content: center;
}

.slide-narration-bar {
  background: ${v('--slide-color-overlay')};
  color: ${v('--slide-color-on-overlay')};
  border-radius: ${v('--slide-radius-md')};
  font-family: ${v('--slide-font-body-family')};
  font-size: ${v('--slide-font-caption-size')};
  font-weight: calc(${v('--slide-font-body-weight')} + ${FRAME_METRICS.narrationWeightDelta});
  padding: ${v('--slide-narration-padding-y')} ${v('--slide-narration-padding-x')};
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
  justify-self: center;
}

.slide .badge--secondary {
  background: ${v('--slide-color-secondary')};
}

.slide *, .slide *::before, .slide *::after {
  box-sizing: border-box;
}`.trim()
}

const buildUtilityCss = (): string => {
  return `
.slide .card {
  background: ${v('--slide-color-surface')};
  border: 1px solid ${v('--slide-color-border')};
  border-radius: ${v('--slide-radius-lg')};
  padding: ${v('--slide-spacing-stack-md')};
}

.slide .card h2, .slide .card .subheading {
  font-size: calc(${v('--slide-font-subheading-size')} * 0.6);
  margin-bottom: ${v('--slide-spacing-stack-sm')};
}

.slide .card p, .slide .card .body {
  font-size: ${v('--slide-font-small-size')};
  color: ${v('--slide-color-text-secondary')};
}

.slide .overlay-bar {
  background: ${v('--slide-color-overlay')};
  color: ${v('--slide-color-on-overlay')};
  border-radius: ${v('--slide-radius-md')};
  padding: ${v('--slide-spacing-stack-sm')} ${v('--slide-spacing-stack-md')};
}

.slide-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: ${v('--slide-spacing-item-gap')};
}

.slide-grid-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: ${v('--slide-spacing-item-gap')};
}

.slide .text-lg { font-size: calc(${v('--slide-font-body-size')} * 1.15); }
.slide .text-xl { font-size: calc(${v('--slide-font-body-size')} * 1.3); }
.slide .text-2xl { font-size: calc(${v('--slide-font-body-size')} * 1.5); }
.slide .text-3xl { font-size: calc(${v('--slide-font-body-size')} * 1.75); }
.slide .text-muted { color: ${v('--slide-color-text-muted')}; }
.slide .text-center { text-align: center; }
.slide .font-bold { font-weight: 700; }

.slide .footnote {
  position: absolute;
  bottom: ${v('--slide-spacing-page-y')};
  left: ${v('--slide-spacing-page-x')};
  right: ${v('--slide-spacing-page-x')};
  font-family: ${v('--slide-font-small-family')};
  font-size: ${v('--slide-font-small-size')};
  color: ${v('--slide-color-text-muted')};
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

// --- layout-specific CSS (driven by registry) ---

const buildOverrideVariables = (
  globalTokens: SlideTokens,
  overrideTokens: SlideTokens,
  selector: string
): string => {
  const globalVars = buildCssVariablesFlat(globalTokens)
  const overrideVars = buildCssVariablesFlat(overrideTokens)

  const diffs: Array<[string, string]> = []
  for (const [name, value] of overrideVars) {
    const globalValue = globalVars.find(([n]) => n === name)?.[1]
    if (globalValue !== value) {
      diffs.push([name, value])
    }
  }

  if (diffs.length === 0) return ''

  const lines = diffs.map(([name, value]) => `  ${name}: ${value};`)
  return `${selector} {\n${lines.join('\n')}\n}`
}

const buildCssVariablesFlat = (tokens: SlideTokens): Array<[string, string]> => {
  const { colors, radius, spacing, typography } = tokens
  const badge = getBadgeMetrics(tokens)
  const narration = getNarrationMetrics(tokens)
  const vars: Array<[string, string]> = [
    ...flattenObject(colors, '--slide-color'),
    ...flattenObject(radius, '--slide-radius'),
    ...flattenObject(spacing, '--slide-spacing'),
    ['--slide-badge-font-size', `${badge.fontSize}px`],
    ['--slide-badge-padding-y', `${badge.paddingY}px`],
    ['--slide-badge-padding-x', `${badge.paddingX}px`],
    ['--slide-narration-padding-y', `${narration.paddingY}px`],
    ['--slide-narration-padding-x', `${narration.paddingX}px`],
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

  return vars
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
    '/* === Font Import === */',
    buildFontCss(tokens),
    '',
    '/* === Slide Master Tokens === */',
    buildCssVariables(tokens),
    '',
    '/* === Layout Structure === */',
    buildCoreCss(options.frame),
    '',
    '/* === Content Utilities === */',
    buildUtilityCss(),
    '',
    '/* === Typography Rules === */',
    buildTypographyCss(),
  ].join('\n\n')
}

export const exportMasterStylesheet = (config: MasterConfig): string => {
  const { tokens, frame, layouts } = config
  const sections: string[] = [
    '/* === Font Import === */',
    buildFontCss(tokens),
    '',
    '/* === Slide Master Tokens (Global) === */',
    buildCssVariables(tokens),
    '',
    '/* === Layout Structure === */',
    buildCoreCss(frame),
    '',
    '/* === Content Utilities === */',
    buildUtilityCss(),
    '',
    '/* === Typography Rules === */',
    buildTypographyCss(),
  ]

  // Layout-specific structure CSS (driven by registry)
  const allLayouts = getAllLayouts()
  const layoutStructures = allLayouts
    .map((l) => l.exportCssVariant?.() ?? '')
    .filter(Boolean)

  if (layoutStructures.length > 0) {
    sections.push('', '/* === Layout Variants === */')
    sections.push(...layoutStructures.map((s) => '\n' + s))
  }

  // Layout-specific token overrides
  const overrideSections: string[] = []
  for (const [layoutId, layoutConfig] of Object.entries(layouts)) {
    if (!layoutConfig.tokenOverrides) continue
    const resolvedTokens = deepMerge(tokens, layoutConfig.tokenOverrides)
    const css = buildOverrideVariables(
      tokens,
      resolvedTokens,
      `.layout-${layoutId}`
    )
    if (css) overrideSections.push(css)
  }

  if (overrideSections.length > 0) {
    sections.push('', '/* === Layout Token Overrides === */')
    sections.push(...overrideSections.map((s) => '\n' + s))
  }

  return sections.join('\n')
}
