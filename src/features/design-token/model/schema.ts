import { z } from 'zod'

const hexColor = z.string().regex(/^#[0-9a-fA-F]{3,8}$/, 'Invalid hex color')

export const textStyleTokenSchema = z.object({
  fontFamily: z.string().min(1),
  fontSize: z.number().positive(),
  fontWeight: z.number().int().min(100).max(900),
  letterSpacing: z.string(),
  lineHeight: z.number().positive(),
})

export const slideTokensSchema = z.object({
  colors: z.object({
    primary: hexColor,
    background: hexColor,
    foreground: hexColor,
    heading: hexColor,
    muted: hexColor,
    panel: hexColor,
    panelBorder: hexColor,
    textSecondary: hexColor,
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

export const frameTextSchema = z.object({
  color: hexColor.optional(),
  text: z.string().min(1),
})

export const headerBodyFooterFrameSchema = z.object({
  footer: frameTextSchema.optional(),
  header: frameTextSchema.optional(),
})

export const baseSlideDefinitionSchema = z.object({
  frame: headerBodyFooterFrameSchema.optional(),
  id: z.string().min(1),
  layoutId: z.literal('header-body-footer'),
})

export const textSlideDefinitionSchema = baseSlideDefinitionSchema.extend({
  content: z.object({
    body: z.string(),
    title: z.string(),
  }),
  type: z.literal('text'),
})

export const slideDefinitionSchema = textSlideDefinitionSchema
