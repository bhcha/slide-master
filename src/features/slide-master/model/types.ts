import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'

export type LayoutId = 'header-body-footer'

export type HeaderBodyFooterSlots = {
  body: ReactNode
  footer?: ReactNode
  header?: ReactNode
}

export type SlideMaster = {
  layoutId: LayoutId
  tokens: SlideTokens
}
