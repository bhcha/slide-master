import type { ComponentType, ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import type { DeepPartial } from '@/features/design-token/model/deep-merge'
import type { FrameConfig } from '@/features/slide-master/model/types'

export type LayoutId = 'header-body-footer' | 'title-only' | 'two-column' | 'blank-canvas' | (string & {})

export type LayoutRenderProps<TSlots> = {
  slots: TSlots
  tokens: SlideTokens
}

export type LayoutFeatures = {
  footer?: boolean
  header?: boolean
  narrationBar?: boolean
}

export type SlotType = 'content' | 'prompt'

export type SlotFieldDef = {
  key: string
  label: string
  multiline?: boolean
  type: SlotType
}

export type SlideTextNodeToken = {
  color: string
  fontFamily: string
  fontSize: number
  fontWeight: number
}

export type SlideSlotBuildContext = {
  footer: ReactNode
  frame: FrameConfig
  header: ReactNode
  narrationBar: ReactNode
  placeholderColor: string
  slots: Record<string, string>
  tag: ReactNode
  textNode: (
    text: string | undefined,
    placeholder: string,
    token: SlideTextNodeToken
  ) => ReactNode
  tokens: SlideTokens
  wrapPlaceholder: (node: ReactNode, slotKeys: string[]) => ReactNode
}

export type LayoutDefinition<TSlots> = {
  Component: ComponentType<LayoutRenderProps<TSlots>>
  buildPreviewSlots: (tokens: SlideTokens, frame: FrameConfig, narrationBar: ReactNode, tag: ReactNode, header: ReactNode, footer: ReactNode) => TSlots
  buildSlideSlots: (context: SlideSlotBuildContext) => TSlots
  defaultFrameOverrides?: DeepPartial<FrameConfig>
  defaultTokenOverrides?: DeepPartial<SlideTokens>
  exportCssVariant?: () => string
  exportHtmlExample: () => string
  features: LayoutFeatures
  id: string
  label: string
  slotSchema: SlotFieldDef[]
}

export type LayoutPreviewCard = {
  description: string
  id: string
  title: string
}

export type HeaderBodyFooterSlots = {
  body: ReactNode
  footer?: ReactNode
  footerBorderTop?: boolean
  header?: ReactNode
  headerBorderBottom?: boolean
  narrationBar?: ReactNode
}

export type TitleOnlySlots = {
  narrationBar?: ReactNode
  subtitle?: ReactNode
  tag?: ReactNode
  title: ReactNode
}

export type TwoColumnSlots = {
  footer?: ReactNode
  footerBorderTop?: boolean
  header?: ReactNode
  headerBorderBottom?: boolean
  left: ReactNode
  narrationBar?: ReactNode
  right: ReactNode
}

export type BlankCanvasSlots = {
  content: ReactNode
  narrationBar?: ReactNode
}
