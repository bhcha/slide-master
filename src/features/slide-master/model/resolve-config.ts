import type { SlideTokens } from '@/features/design-token/model'
import { deepMerge, type DeepPartial } from '@/features/design-token/model/deep-merge'
import type { LayoutDefinition } from '@/features/layout-registry/model/types'
import type { FrameConfig, LayoutConfig } from './types'

export function resolveTokens(
  globalTokens: SlideTokens,
  layout: LayoutDefinition<unknown> | undefined,
  layoutConfig?: LayoutConfig
): SlideTokens {
  let tokens = globalTokens
  if (layout?.defaultTokenOverrides) {
    tokens = deepMerge(tokens, layout.defaultTokenOverrides)
  }
  if (layoutConfig?.tokenOverrides) {
    tokens = deepMerge(tokens, layoutConfig.tokenOverrides)
  }
  return tokens
}

export function resolveFrame(
  globalFrame: FrameConfig,
  layout: LayoutDefinition<unknown> | undefined,
  layoutConfig?: LayoutConfig
): FrameConfig {
  let frame = globalFrame
  if (layout?.defaultFrameOverrides) {
    frame = deepMerge(
      frame as Record<string, unknown>,
      layout.defaultFrameOverrides as DeepPartial<Record<string, unknown>>
    ) as FrameConfig
  }
  if (layoutConfig?.frameOverrides) {
    frame = deepMerge(
      frame as Record<string, unknown>,
      layoutConfig.frameOverrides as DeepPartial<Record<string, unknown>>
    ) as FrameConfig
  }
  return frame
}
