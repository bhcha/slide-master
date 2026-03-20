import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { getLayout } from '@/features/layout-registry/model/registry'
import type { SlotFrameBinding, SlideTextNodeToken } from '@/features/layout-registry/model/types'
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

function isFrameBindingActive(binding: SlotFrameBinding, frame: FrameConfig): boolean {
  switch (binding) {
    case 'header.tag': return !!frame.header?.tag
    case 'header.title': return !!frame.header?.title
    case 'header.subtitle': return !!frame.header?.subtitle
    case 'footer.left': return !!frame.footer?.left
    case 'footer.right': return !!frame.footer?.right
    case 'narrationBar': return !!frame.narrationBar
  }
}

function injectFrameBindingText(
  frame: FrameConfig,
  binding: SlotFrameBinding,
  text: string
): void {
  switch (binding) {
    case 'header.tag':
      if (frame.header?.tag) frame.header.tag = { ...frame.header.tag, text }
      break
    case 'header.title':
      if (frame.header?.title) frame.header.title = { ...frame.header.title, text }
      break
    case 'header.subtitle':
      if (frame.header?.subtitle) frame.header.subtitle = { ...frame.header.subtitle, text }
      break
    case 'footer.left':
      if (frame.footer?.left) frame.footer.left = { ...frame.footer.left, text }
      break
    case 'footer.right':
      if (frame.footer?.right) frame.footer.right = { ...frame.footer.right, text }
      break
    case 'narrationBar':
      if (frame.narrationBar) frame.narrationBar = { text }
      break
  }
}

export function buildSlotNodes(
  entry: SlideEntry,
  frame: FrameConfig,
  tokens: SlideTokens
): Record<string, ReactNode> {
  const { layoutId, slots } = entry
  const layout = getLayout(layoutId)
  if (!layout) return {}
  const schema = layout.slotSchema
  const placeholderColor = tokens.colors.textMuted

  // 1. Remove slots whose frameBinding is inactive
  const visibleSlots: Record<string, string> = { ...slots }
  for (const field of schema) {
    if (field.frameBinding && !isFrameBindingActive(field.frameBinding, frame)) {
      delete visibleSlots[field.key]
    }
  }

  // 2. Build frame — inject slot text into frame items via frameBinding
  const overriddenFrame: FrameConfig = structuredClone(frame)
  for (const field of schema) {
    if (!field.frameBinding) continue
    if (!isFrameBindingActive(field.frameBinding, frame)) continue
    const text = visibleSlots[field.key] || field.placeholder || field.label
    injectFrameBindingText(overriddenFrame, field.frameBinding, text)
  }

  // 3. Remove empty frame items (no text at all)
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

  const wrapPlaceholder = (node: ReactNode, slotKeys: string[]): ReactNode => {
    if (!node) return null
    const hasValue = slotKeys.some((slotKey) => !!visibleSlots[slotKey])
    if (hasValue) return node
    return <span style={{ opacity: 0.35 }}>{node}</span>
  }

  return layout.buildSlideSlots({
    footer,
    frame: overriddenFrame,
    header,
    narrationBar,
    placeholderColor,
    slots: visibleSlots,
    tag,
    textNode: (text, placeholder, token) => textNode(text, placeholder, token, placeholderColor),
    tokens,
    wrapPlaceholder,
  }) as Record<string, ReactNode>
}
