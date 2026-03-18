import { baseSlideTokens } from '@/features/design-token/model'

export const exportTokensAsCssVariables = () => {
  const { colors, radius, spacing, typography } = baseSlideTokens

  return `
:root {
  --slide-color-accent: ${colors.accent};
  --slide-color-background: ${colors.background};
  --slide-color-foreground: ${colors.foreground};
  --slide-color-heading: ${colors.heading};
  --slide-color-muted: ${colors.muted};
  --slide-color-panel: ${colors.panel};
  --slide-color-panel-border: ${colors.panelBorder};
  --slide-color-text-secondary: ${colors.textSecondary};
  --slide-radius-md: ${radius.md}px;
  --slide-radius-lg: ${radius.lg}px;
  --slide-radius-xl: ${radius.xl}px;
  --slide-spacing-page-x: ${spacing.pageX}px;
  --slide-spacing-page-y: ${spacing.pageY}px;
  --slide-spacing-header-height: ${spacing.headerHeight}px;
  --slide-spacing-footer-height: ${spacing.footerHeight}px;
  --slide-spacing-section-gap: ${spacing.sectionGap}px;
  --slide-spacing-item-gap: ${spacing.itemGap}px;
  --slide-spacing-stack-sm: ${spacing.stackSm}px;
  --slide-spacing-stack-md: ${spacing.stackMd}px;
  --slide-spacing-stack-lg: ${spacing.stackLg}px;
  --slide-font-heading-size: ${typography.heading.fontSize}px;
  --slide-font-heading-family: '${typography.heading.fontFamily}';
  --slide-font-subheading-size: ${typography.subheading.fontSize}px;
  --slide-font-body-size: ${typography.body.fontSize}px;
  --slide-font-body-family: '${typography.body.fontFamily}';
  --slide-font-small-size: ${typography.small.fontSize}px;
  --slide-font-caption-size: ${typography.caption.fontSize}px;
  --slide-font-code-size: ${typography.code.fontSize}px;
  --slide-font-code-family: '${typography.code.fontFamily}';
}
`.trim()
}
