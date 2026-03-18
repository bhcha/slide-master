import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { FrameConfig } from '@/features/slide-master/model/types'
import { renderMasterFrame } from '@/features/slide-master/ui/render-master-frame'
import type { SlideEntry } from '../model/types'

function textNode(text: string | undefined, token: { color: string; fontFamily: string; fontSize: number; fontWeight: number }, margin = 0): ReactNode {
  if (!text) return null
  return (
    <p style={{ color: token.color, fontFamily: token.fontFamily, fontSize: token.fontSize, fontWeight: token.fontWeight, margin }}>
      {text}
    </p>
  )
}

export function buildSlotNodes(
  entry: SlideEntry,
  frame: FrameConfig,
  tokens: SlideTokens
): Record<string, ReactNode> {
  const { layoutId, slots } = entry

  // Build overridden frame for header/footer text
  const overriddenFrame: FrameConfig = {
    ...frame,
    header: frame.header ? {
      ...frame.header,
      tag: frame.header.tag ? { ...frame.header.tag, text: slots.headerTag || frame.header.tag.text } : frame.header.tag,
      title: frame.header.title ? { ...frame.header.title, text: slots.headerTitle || frame.header.title.text } : frame.header.title,
      subtitle: frame.header.subtitle ? { ...frame.header.subtitle, text: slots.headerSubtitle || frame.header.subtitle.text } : frame.header.subtitle,
    } : frame.header,
    footer: frame.footer ? {
      ...frame.footer,
      left: frame.footer.left ? { ...frame.footer.left, text: slots.footerLeft || frame.footer.left.text } : frame.footer.left,
      right: frame.footer.right ? { ...frame.footer.right, text: slots.footerRight || frame.footer.right.text } : frame.footer.right,
    } : frame.footer,
    narrationBar: slots.narration ? { text: slots.narration } : frame.narrationBar,
  }

  const { footer, header, narrationBar } = renderMasterFrame(overriddenFrame, tokens)

  if (layoutId === 'title-only') {
    return {
      narrationBar,
      subtitle: textNode(slots.subtitle, { color: tokens.colors.textSecondary, fontFamily: tokens.typography.subheading.fontFamily, fontSize: tokens.typography.subheading.fontSize, fontWeight: tokens.typography.subheading.fontWeight }),
      title: textNode(slots.title, { color: tokens.colors.text, fontFamily: tokens.typography.heading.fontFamily, fontSize: tokens.typography.heading.fontSize, fontWeight: tokens.typography.heading.fontWeight }),
    }
  }

  if (layoutId === 'two-column') {
    return {
      footer,
      footerBorderTop: overriddenFrame.footer?.borderTop,
      header,
      headerBorderBottom: overriddenFrame.header?.borderBottom,
      left: textNode(slots.leftPrompt, { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }),
      narrationBar,
      right: textNode(slots.rightPrompt, { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }),
    }
  }

  if (layoutId === 'blank-canvas') {
    return {
      content: textNode(slots.contentPrompt, { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }),
      narrationBar,
    }
  }

  // Default: header-body-footer
  return {
    body: textNode(slots.bodyPrompt, { color: tokens.colors.text, fontFamily: tokens.typography.body.fontFamily, fontSize: tokens.typography.body.fontSize, fontWeight: tokens.typography.body.fontWeight }),
    footer,
    footerBorderTop: overriddenFrame.footer?.borderTop,
    header,
    headerBorderBottom: overriddenFrame.header?.borderBottom,
    narrationBar,
  }
}
