import type { LayoutId } from '@/features/layout-registry/model/types'
import { createSlideTheme } from './create-slide-theme'
import type { SlideMaster } from './types'

type CreateSlideMasterOptions = {
  layoutId?: LayoutId
}

export const createSlideMaster = (
  options?: CreateSlideMasterOptions
): SlideMaster => {
  return {
    layoutId: options?.layoutId ?? 'header-body-footer',
    tokens: createSlideTheme(),
  }
}

