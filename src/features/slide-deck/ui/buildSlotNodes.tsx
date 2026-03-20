import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { getLayout } from '@/features/layout-registry/model/registry'
import type { SlotFrameBinding, SlideTextNodeToken } from '@/features/layout-registry/model/types'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import type { SlideEntry } from '../model/types'

const FRAME_BINDING_HANDLERS: Record<
  SlotFrameBinding,
  {
    isActive: (frame: FrameConfig) => boolean
    writeText: (frame: FrameConfig, text: string) => void
  }
> = {
  'footer.left': {
    isActive: (frame) => !!frame.footer?.left,
    writeText: (frame, text) => {
      if (frame.footer?.left) frame.footer.left = { ...frame.footer.left, text }
    },
  },
  'footer.right': {
    isActive: (frame) => !!frame.footer?.right,
    writeText: (frame, text) => {
      if (frame.footer?.right) frame.footer.right = { ...frame.footer.right, text }
    },
  },
  'header.subtitle': {
    isActive: (frame) => !!frame.header?.subtitle,
    writeText: (frame, text) => {
      if (frame.header?.subtitle) frame.header.subtitle = { ...frame.header.subtitle, text }
    },
  },
  'header.tag': {
    isActive: (frame) => !!frame.header?.tag,
    writeText: (frame, text) => {
      if (frame.header?.tag) frame.header.tag = { ...frame.header.tag, text }
    },
  },
  'header.title': {
    isActive: (frame) => !!frame.header?.title,
    writeText: (frame, text) => {
      if (frame.header?.title) frame.header.title = { ...frame.header.title, text }
    },
  },
  narrationBar: {
    isActive: (frame) => !!frame.narrationBar,
    writeText: (frame, text) => {
      if (frame.narrationBar) frame.narrationBar = { text }
    },
  },
}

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
  const schema = layout.slotSchema
  const placeholderColor = tokens.colors.textMuted
  const placeholderBySlot = new Map(schema.map((field) => [field.key, field.placeholder]))

  // 1. Remove slots whose frameBinding is inactive
  const visibleSlots: Record<string, string> = { ...slots }
  for (const field of schema) {
    if (field.frameBinding && !FRAME_BINDING_HANDLERS[field.frameBinding].isActive(frame)) {
      delete visibleSlots[field.key]
    }
  }

  // 2. Build frame — inject slot text into frame items via frameBinding
  const overriddenFrame: FrameConfig = structuredClone(frame)
  for (const field of schema) {
    if (!field.frameBinding) continue
    const binding = FRAME_BINDING_HANDLERS[field.frameBinding]
    if (!binding.isActive(frame)) continue
    const text = visibleSlots[field.key] || field.placeholder || field.label
    binding.writeText(overriddenFrame, text)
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
    placeholderFor: (slotKey, fallback) => placeholderBySlot.get(slotKey) ?? fallback,
    placeholderColor,
    slots: visibleSlots,
    tag,
    textNode: (text, placeholder, token) => textNode(text, placeholder, token, placeholderColor),
    tokens,
    wrapPlaceholder,
  }) as Record<string, ReactNode>
}
