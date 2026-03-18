import { baseSlideTokens, type SlideTokens } from '@/features/design-token/model'

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type SlideThemeOverrides = DeepPartial<SlideTokens>

const deepMerge = <T extends Record<string, unknown>>(
  base: T,
  overrides?: DeepPartial<T>
): T => {
  if (!overrides) return base

  const result = { ...base }

  for (const key of Object.keys(overrides) as Array<keyof T>) {
    const baseVal = base[key]
    const overrideVal = overrides[key]

    if (
      overrideVal !== undefined &&
      typeof baseVal === 'object' &&
      baseVal !== null &&
      typeof overrideVal === 'object' &&
      overrideVal !== null &&
      !Array.isArray(baseVal)
    ) {
      result[key] = deepMerge(
        baseVal as Record<string, unknown>,
        overrideVal as DeepPartial<Record<string, unknown>>
      ) as T[keyof T]
    } else if (overrideVal !== undefined) {
      result[key] = overrideVal as T[keyof T]
    }
  }

  return result
}

export const createSlideTheme = (
  overrides?: SlideThemeOverrides
): SlideTokens => {
  return deepMerge(baseSlideTokens, overrides)
}
