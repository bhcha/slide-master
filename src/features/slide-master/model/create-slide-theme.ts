import { baseSlideTokens, type SlideTokens } from '@/features/design-token/model'
import { deepMerge, type DeepPartial } from '@/features/design-token/model/deep-merge'

export type SlideThemeOverrides = DeepPartial<SlideTokens>

export const createSlideTheme = (
  overrides?: SlideThemeOverrides
): SlideTokens => {
  return deepMerge(baseSlideTokens, overrides)
}
