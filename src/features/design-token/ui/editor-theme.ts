import { colors } from '@/features/design-token/model'

export const editorTheme = {
  background: colors.surface,
  border: colors.border,
  codeBackground: '#232529',
  codeForeground: '#f8fafc',
  labelColor: colors.textMuted,
  primary: colors.primary,
  surface: colors.background,
  textPrimary: colors.textSecondary,
  textSecondary: colors.textMuted,
} as const
