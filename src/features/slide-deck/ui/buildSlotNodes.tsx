import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { getLayout } from '@/features/layout-registry/model/registry'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import type { SlideEntry } from '../model/types'

function textNode(
  text: string | undefined,
  placeholder: string,
  token: { color: string; fontFamily: string; fontSize: number; fontWeight: number },
  placeholderColor: string
): ReactNode {
  const isPlaceholder = !text
  return (
    <p style={{
      color: isPlaceholder ? placeholderColor : token.color,
      fontFamily: token.fontFamily,
      fontSize: token.fontSize,
      fontStyle: isPlaceholder ? 'italic' : 'normal',
      fontWeight: token.fontWeight,
      margin: 0,
      opacity: isPlaceholder ? 0.4 : 1,
    }}>
      {text || placeholder}
    </p>
  )
}

export function buildSlotNodes(
  entry: SlideEntry,
  frame: FrameConfig,
  tokens: SlideTokens
): Record<string, ReactNode> {
  const { layoutId, slots } = entry
  const layout = getLayout(layoutId)
  const schema = layout?.slotSchema ?? []
  const placeholderColor = tokens.colors.textMuted

  // Build frame with slide values or placeholders for preview
  const overriddenFrame: FrameConfig = {
    ...frame,
    header: frame.header ? {
      ...frame.header,
      tag: { ...(frame.header.tag ?? { variant: 'badge' as const }), text: slots.headerTag || (schema.find((f) => f.key === 'headerTag') ? 'Tag' : '') },
      title: { ...(frame.header.title ?? {}), text: slots.headerTitle || (schema.find((f) => f.key === 'headerTitle') ? 'Title' : '') },
      subtitle: { ...(frame.header.subtitle ?? {}), text: slots.headerSubtitle || (schema.find((f) => f.key === 'headerSubtitle') ? 'Subtitle' : '') },
    } : frame.header,
    footer: frame.footer ? {
      ...frame.footer,
      left: { ...(frame.footer.left ?? {}), text: slots.footerLeft || (schema.find((f) => f.key === 'footerLeft') ? 'Footer Left' : '') },
      right: { ...(frame.footer.right ?? {}), text: slots.footerRight || (schema.find((f) => f.key === 'footerRight') ? 'Footer Right' : '') },
    } : frame.footer,
    narrationBar: slots.narration ? { text: slots.narration } : undefined,
  }

  // Remove empty items (no text at all)
  if (overriddenFrame.header) {
    if (!overriddenFrame.header.tag?.text) overriddenFrame.header.tag = undefined
    if (!overriddenFrame.header.title?.text) overriddenFrame.header.title = undefined
    if (!overriddenFrame.header.subtitle?.text) overriddenFrame.header.subtitle = undefined
  }
  if (overriddenFrame.footer) {
    if (!overriddenFrame.footer.left?.text) overriddenFrame.footer.left = undefined
    if (!overriddenFrame.footer.right?.text) overriddenFrame.footer.right = undefined
  }

  const { footer, header, narrationBar, tag } = renderMasterFrame(overriddenFrame, tokens)

  // Wrap frame nodes with placeholder opacity when slot is empty
  const wrapPlaceholder = (node: ReactNode, slotKey: string): ReactNode => {
    if (!node) return null
    const hasValue = !!slots[slotKey]
    if (hasValue) return node
    return <span style={{ opacity: 0.35 }}>{node}</span>
  }

  if (layoutId === 'title-only') {
    return {
      tag: wrapPlaceholder(tag, 'headerTag'),
      narrationBar,
      subtitle: textNode(slots.subtitle, 'Subtitle', { color: tokens.colors.textSecondary, fontFamily: tokens.typography.subheading.fontFamily, fontSize: tokens.typography.subheading.fontSize, fontWeight: tokens.typography.subheading.fontWeight }, placeholderColor),
      title: textNode(slots.title, 'Title', { color: tokens.colors.text, fontFamily: tokens.typography.heading.fontFamily, fontSize: tokens.typography.heading.fontSize, fontWeight: tokens.typography.heading.fontWeight }, placeholderColor),
    }
  }

  if (layoutId === 'two-column') {
    return {
      footer: wrapPlaceholder(footer, 'footerLeft'),
      footerBorderTop: overriddenFrame.footer?.borderTop,
      header: wrapPlaceholder(header, 'headerTitle'),
      headerBorderBottom: overriddenFrame.header?.borderBottom,
      left: textNode(slots.leftPrompt, 'Left Column', { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }, placeholderColor),
      narrationBar,
      right: textNode(slots.rightPrompt, 'Right Column', { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }, placeholderColor),
    }
  }

  if (layoutId === 'blank-canvas') {
    return {
      content: textNode(slots.contentPrompt, 'Content', { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }, placeholderColor),
      narrationBar,
    }
  }

  // Default: header-body-footer
  return {
    body: textNode(slots.bodyPrompt, 'Body content', { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }, placeholderColor),
    footer: wrapPlaceholder(footer, 'footerLeft'),
    footerBorderTop: overriddenFrame.footer?.borderTop,
    header: wrapPlaceholder(header, 'headerTag'),
    headerBorderBottom: overriddenFrame.header?.borderBottom,
    narrationBar,
  }
}
