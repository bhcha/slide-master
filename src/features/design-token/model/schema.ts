import { z } from 'zod'

import { TYPOGRAPHY_ROLE_ORDER } from './typography-definitions'

const colorValue = z.string().min(1)

export const textStyleTokenSchema = z.object({
  fontFamily: z.string().min(1),
  fontSize: z.number().positive(),
  fontWeight: z.number().int().min(100).max(900),
  letterSpacing: z.string(),
  lineHeight: z.number().positive(),
})

const typographySchemaShape = Object.fromEntries(
  TYPOGRAPHY_ROLE_ORDER.map((role) => [role, textStyleTokenSchema])
) as Record<string, typeof textStyleTokenSchema>

const typographyOverrideSchemaShape = Object.fromEntries(
  TYPOGRAPHY_ROLE_ORDER.map((role) => [role, textStyleTokenSchema.partial().optional()])
) as Record<string, z.ZodTypeAny>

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
  typography: z.object(typographySchemaShape),
})

export const frameItemSchema = z.object({
  color: colorValue.optional(),
  text: z.string().optional(),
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
  narrationBar: z.object({ text: z.string().optional() }).optional(),
})

export const layoutConfigSchema = z.object({
  frameOverrides: z.object({
    footer: footerFrameSchema.extend({
      left: frameItemSchema.nullable().optional(),
      right: frameItemSchema.nullable().optional(),
    }).nullable().optional(),
    header: headerFrameSchema.extend({
      subtitle: frameItemSchema.nullable().optional(),
      tag: frameItemSchema.nullable().optional(),
      title: frameItemSchema.nullable().optional(),
    }).nullable().optional(),
    narrationBar: z.object({ text: z.string().optional() }).nullable().optional(),
  }).optional(),
  tokenOverrides: z.object({
    colors: slideTokensSchema.shape.colors.partial().optional(),
    radius: slideTokensSchema.shape.radius.partial().optional(),
    spacing: slideTokensSchema.shape.spacing.partial().optional(),
    typography: z.object(typographyOverrideSchemaShape).partial().optional(),
  }).optional(),
})

export const masterConfigSchema = z.object({
  frame: frameConfigSchema,
  layouts: z.record(z.string(), layoutConfigSchema),
  tokens: slideTokensSchema,
})

export const slideEntrySchema = z.object({
  id: z.string().min(1),
  layoutId: z.string(),
  slots: z.record(z.string(), z.string()),
})

export const deckConfigSchema = z.object({
  slides: z.array(slideEntrySchema),
})

export const projectFileSchema = z.object({
  css: z.string().optional(),
  deck: deckConfigSchema,
  master: masterConfigSchema,
  version: z.literal(2),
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
