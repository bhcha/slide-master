import type { SlideTokens } from '@/features/design-token/model'
import type { LayoutId } from '@/features/layout-registry/model/types'

export type FrameText = {
  color?: string
  text: string
}

export type HeaderBodyFooterFrame = {
  footer?: FrameText
  header?: FrameText
}

export type SlideMaster = {
  layoutId: LayoutId
  tokens: SlideTokens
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
