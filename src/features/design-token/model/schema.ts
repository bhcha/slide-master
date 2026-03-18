import { z } from 'zod'

const colorValue = z.string().min(1)

export const textStyleTokenSchema = z.object({
  fontFamily: z.string().min(1),
  fontSize: z.number().positive(),
  fontWeight: z.number().int().min(100).max(900),
  letterSpacing: z.string(),
  lineHeight: z.number().positive(),
})

export const slideTokensSchema = z.object({
  colors: z.object({
    background: colorValue,
    border: colorValue,
    onOverlay: colorValue,
    onPrimary: colorValue,
    overlay: colorValue,
    primary: colorValue,
    secondary: colorValue,
    surface: colorValue,
    text: colorValue,
    textMuted: colorValue,
    textSecondary: colorValue,
  }),
  radius: z.object({
    lg: z.number().nonnegative(),
    md: z.number().nonnegative(),
    xl: z.number().nonnegative(),
  }),
  spacing: z.object({
    footerHeight: z.number().nonnegative(),
    headerHeight: z.number().nonnegative(),
    itemGap: z.number().nonnegative(),
    pageX: z.number().nonnegative(),
    pageY: z.number().nonnegative(),
    sectionGap: z.number().nonnegative(),
    stackLg: z.number().nonnegative(),
    stackMd: z.number().nonnegative(),
    stackSm: z.number().nonnegative(),
  }),
  typography: z.object({
    body: textStyleTokenSchema,
    caption: textStyleTokenSchema,
    code: textStyleTokenSchema,
    heading: textStyleTokenSchema,
    small: textStyleTokenSchema,
    subheading: textStyleTokenSchema,
  }),
})

export const frameItemSchema = z.object({
  color: colorValue.optional(),
  text: z.string().min(1),
  variant: z.enum(['badge', 'text']).optional(),
})

export const headerFrameSchema = z.object({
  align: z.enum(['center', 'left']).optional(),
  borderBottom: z.boolean().optional(),
  subtitle: frameItemSchema.optional(),
  tag: frameItemSchema.optional(),
  title: frameItemSchema.optional(),
})

export const footerFrameSchema = z.object({
  align: z.enum(['center', 'left']).optional(),
  borderTop: z.boolean().optional(),
  left: frameItemSchema.optional(),
  right: frameItemSchema.optional(),
})

export const frameConfigSchema = z.object({
  footer: footerFrameSchema.optional(),
  header: headerFrameSchema.optional(),
  narrationBar: z.object({ text: z.string() }).optional(),
})

export const baseSlideDefinitionSchema = z.object({
  id: z.string().min(1),
  layoutId: z.string().min(1),
})

export const textSlideDefinitionSchema = baseSlideDefinitionSchema.extend({
  content: z.object({
    body: z.string(),
    title: z.string(),
  }),
  type: z.literal('text'),
})

export const slideDefinitionSchema = textSlideDefinitionSchema
