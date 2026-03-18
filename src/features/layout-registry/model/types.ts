import type { ComponentType, ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'

export type LayoutId = 'header-body-footer' | (string & {})

export type LayoutRenderProps<TSlots> = {
  slots: TSlots
  tokens: SlideTokens
}

export type LayoutDefinition<TSlots> = {
  Component: ComponentType<LayoutRenderProps<TSlots>>
  id: string
}

export type LayoutPreviewCard = {
  description: string
  id: string
  title: string
}

export type HeaderBodyFooterSlots = {
  body: ReactNode
  footer?: ReactNode
  header?: ReactNode
}
