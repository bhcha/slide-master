import { DEFAULT_LAYOUT_ID } from '@/features/layout-registry/model/constants'
import type { LayoutId } from '@/features/layout-registry/model/types'
import type { TextSlideDefinition } from './types'

type CreateTextSlideOptions = {
  body: string
  id: string
  layoutId?: LayoutId
  title: string
}

export const createTextSlide = ({
  body,
  id,
  layoutId = DEFAULT_LAYOUT_ID,
  title,
}: CreateTextSlideOptions): TextSlideDefinition => {
  return {
    content: { body, title },
    id,
    layoutId,
    type: 'text',
  }
}
