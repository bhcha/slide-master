import type { SlideTokens } from '@/features/design-token/model'
import type { LayoutId } from '@/features/layout-registry/model/types'

export type FrameItemVariant = 'badge' | 'text'

export type FrameItem = {
  color?: string
  text: string
  variant?: FrameItemVariant
}

export type FrameAlign = 'center' | 'left'

export type HeaderFrame = {
  align?: FrameAlign
  borderBottom?: boolean
  subtitle?: FrameItem
  tag?: FrameItem
  title?: FrameItem
}

export type FooterFrame = {
  align?: FrameAlign
  borderTop?: boolean
  left?: FrameItem
  right?: FrameItem
}

export type SubtitleBar = {
  text: string
}

export type FrameConfig = {
  footer?: FooterFrame
  header?: HeaderFrame
  subtitleBar?: SubtitleBar
}

export type SlideMaster = {
  frame: FrameConfig
  layoutId: LayoutId
  tokens: SlideTokens
}

// Legacy types kept for SlideRenderer compatibility
export type FrameText = {
  color?: string
  text: string
}

export type HeaderBodyFooterFrame = {
  footer?: FrameText
  header?: FrameText
}

export type BaseSlideDefinition = {
  frame?: HeaderBodyFooterFrame
  id: string
  layoutId: LayoutId
}

export type TextSlideDefinition = BaseSlideDefinition & {
  content: {
    body: string
    title: string
  }
  type: 'text'
}

export type SlideDefinition = TextSlideDefinition
