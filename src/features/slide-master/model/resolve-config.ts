import type { SlideTokens } from '@/features/design-token/model'
import { deepMerge, type DeepPartial } from '@/features/design-token/model/deep-merge'
import type { LayoutDefinition } from '@/features/layout-registry/model/types'
import type { DeepNullablePartial, FrameConfig, LayoutConfig } from './types'

function mergeNullableOverrides<T extends Record<string, unknown>>(
  base: T,
  overrides?: DeepNullablePartial<T>
): T {
  if (!overrides) return base

  const result = { ...base }

  for (const key of Object.keys(overrides) as Array<keyof T>) {
    const baseVal = base[key]
    const overrideVal = overrides[key]

    if (overrideVal === null) {
      delete result[key]
      continue
    }

    if (
      overrideVal !== undefined &&
      typeof baseVal === 'object' &&
      baseVal !== null &&
      typeof overrideVal === 'object' &&
      overrideVal !== null &&
      !Array.isArray(baseVal)
    ) {
      result[key] = mergeNullableOverrides(
        baseVal as Record<string, unknown>,
        overrideVal as DeepNullablePartial<Record<string, unknown>>
      ) as T[keyof T]
      continue
    }

    if (overrideVal !== undefined) {
      result[key] = overrideVal as T[keyof T]
    }
  }

  return result
}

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
    frame = mergeNullableOverrides(
      frame as Record<string, unknown>,
      layoutConfig.frameOverrides as DeepNullablePartial<Record<string, unknown>>
    ) as FrameConfig
  }
  return frame
}
