import type { SlideTokens } from '@/features/design-token/model'
import type { DeepPartial } from '@/features/design-token/model/deep-merge'
import type { LayoutId } from '@/features/layout-registry/model/types'

export type FrameItemVariant = 'badge' | 'text'

export type FrameItem = {
  color?: string
  text?: string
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

export type NarrationBar = {
  text?: string
}

export type FrameConfig = {
  footer?: FooterFrame
  header?: HeaderFrame
  narrationBar?: NarrationBar
}

export type SlideMaster = {
  frame: FrameConfig
  layoutId: LayoutId
  tokens: SlideTokens
}

export type BaseSlideDefinition = {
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

export type DeepNullablePartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepNullablePartial<T[P]> | null : T[P] | null
}

export type LayoutConfig = {
  frameOverrides?: DeepNullablePartial<FrameConfig>
  tokenOverrides?: DeepPartial<SlideTokens>
}

export type MasterConfig = {
  frame: FrameConfig
  layouts: Record<string, LayoutConfig>
  tokens: SlideTokens
}
