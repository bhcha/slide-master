import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { getLayout } from '@/features/layout-registry/model/registry'
import type { SlideTextNodeToken } from '@/features/layout-registry/model/types'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import type { SlideEntry } from '../model/types'

function textNode(
  text: string | undefined,
  placeholder: string,
  token: SlideTextNodeToken,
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
  if (!layout) return {}
  const schema = layout?.slotSchema ?? []
  const placeholderColor = tokens.colors.textMuted

  // Build frame — only include items that are enabled in master frame config
  const overriddenFrame: FrameConfig = {
    ...frame,
    header: frame.header ? {
      ...frame.header,
      tag: frame.header.tag
        ? { ...frame.header.tag, text: slots.headerTag || (schema.find((f) => f.key === 'headerTag') ? 'Tag' : '') }
        : undefined,
      title: frame.header.title
        ? { ...frame.header.title, text: slots.headerTitle || (schema.find((f) => f.key === 'headerTitle') ? 'Title' : '') }
        : undefined,
      subtitle: frame.header.subtitle
        ? { ...frame.header.subtitle, text: slots.headerSubtitle || (schema.find((f) => f.key === 'headerSubtitle') ? 'Subtitle' : '') }
        : undefined,
    } : frame.header,
    footer: frame.footer ? {
      ...frame.footer,
      left: frame.footer.left
        ? { ...frame.footer.left, text: slots.footerLeft || (schema.find((f) => f.key === 'footerLeft') ? 'Footer Left' : '') }
        : undefined,
      right: frame.footer.right
        ? { ...frame.footer.right, text: slots.footerRight || (schema.find((f) => f.key === 'footerRight') ? 'Footer Right' : '') }
        : undefined,
    } : frame.footer,
    narrationBar: frame.narrationBar
      ? { text: slots.narration || 'Narration' }
      : undefined,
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
  const wrapPlaceholder = (node: ReactNode, slotKeys: string[]): ReactNode => {
    if (!node) return null
    const hasValue = slotKeys.some((slotKey) => !!slots[slotKey])
    if (hasValue) return node
    return <span style={{ opacity: 0.35 }}>{node}</span>
  }

  return layout.buildSlideSlots({
    footer,
    frame: overriddenFrame,
    header,
    narrationBar,
    placeholderColor,
    slots,
    tag,
    textNode: (text, placeholder, token) => textNode(text, placeholder, token, placeholderColor),
    tokens,
    wrapPlaceholder,
  }) as Record<string, ReactNode>
}
