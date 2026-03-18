import { colors } from '@/features/design-token/model'

/**
 * Editor UI theme constants derived from design tokens.
 * Used for the editor shell and token preview panel — NOT for slide rendering.
 */
export const editorTheme = {
  primary: colors.primary,
  background: colors.panel,
  border: colors.panelBorder,
  codeBackground: '#232529',
  codeForeground: '#f8fafc',
  labelColor: colors.muted,
  surface: colors.background,
  textPrimary: colors.textSecondary,
  textSecondary: colors.muted,
} as const
