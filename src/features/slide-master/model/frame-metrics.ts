import type { SlideTokens } from '@/features/design-token/model'

export const FRAME_METRICS = {
  badgeFontRatio: 0.78,
  badgePaddingXRatio: 0.67,
  badgePaddingYRatio: 0.5,
  narrationWeightDelta: 100,
  previewNarrationTop: '85%',
} as const

export function getBadgeMetrics(tokens: SlideTokens) {
  return {
    fontSize: tokens.typography.caption.fontSize * FRAME_METRICS.badgeFontRatio,
    paddingX: tokens.spacing.stackMd * FRAME_METRICS.badgePaddingXRatio,
    paddingY: tokens.spacing.stackSm * FRAME_METRICS.badgePaddingYRatio,
  }
}

export function getNarrationMetrics(tokens: SlideTokens) {
  return {
    fontWeight: tokens.typography.body.fontWeight + FRAME_METRICS.narrationWeightDelta,
    paddingX: tokens.spacing.stackMd,
    paddingY: tokens.spacing.stackSm,
  }
}
