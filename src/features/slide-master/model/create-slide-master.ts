import { DEFAULT_LAYOUT_ID } from '@/features/layout-registry/model/constants'
import type { LayoutId } from '@/features/layout-registry/model/types'
import { createSlideTheme } from './create-slide-theme'
import type { FrameConfig, SlideMaster } from './types'

type CreateSlideMasterOptions = {
  frame?: FrameConfig
  layoutId?: LayoutId
}

export const createSlideMaster = (
  options?: CreateSlideMasterOptions
): SlideMaster => {
  return {
    frame: options?.frame ?? {},
    layoutId: options?.layoutId ?? DEFAULT_LAYOUT_ID,
    tokens: createSlideTheme(),
  }
}
