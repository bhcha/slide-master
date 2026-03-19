import { baseSlideTokens } from '@/features/design-token/model'
import type { MasterConfig } from './types'
import { defaultFrameConfig } from './constants'

export function createDefaultMasterConfig(): MasterConfig {
  return {
    frame: structuredClone(defaultFrameConfig),
    layouts: {},
    tokens: structuredClone(baseSlideTokens),
  }
}
