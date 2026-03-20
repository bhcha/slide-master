import { getLayout } from '@/features/layout-registry/model/registry'
import type { DeckConfig, SlideEntry } from './types'

export type DeckIssue = {
  message: string
  slideId: string
}

function sanitizeSlots(layoutId: string, slots: Record<string, string>): Record<string, string> {
  const layout = getLayout(layoutId)
  if (!layout) return {}

  const allowedKeys = new Set(layout.slotSchema.map((field) => field.key))
  const sanitizedEntries = Object.entries(slots).filter(([key, value]) => {
    return allowedKeys.has(key) && typeof value === 'string'
  })

  return Object.fromEntries(sanitizedEntries)
}

export function sanitizeSlideEntry(slide: SlideEntry): SlideEntry {
  return {
    ...slide,
    slots: sanitizeSlots(slide.layoutId, slide.slots),
  }
}

export function sanitizeSlotsForLayout(slots: Record<string, string>, layoutId: string): Record<string, string> {
  return sanitizeSlots(layoutId, slots)
}

export function sanitizeDeckConfig(deck: DeckConfig): DeckConfig {
  return {
    slides: deck.slides.map(sanitizeSlideEntry),
  }
}

export function getDeckIssues(deck: DeckConfig): DeckIssue[] {
  const issues: DeckIssue[] = []

  for (const slide of deck.slides) {
    const layout = getLayout(slide.layoutId)

    if (!slide.layoutId) {
      issues.push({
        message: 'Layout is not selected.',
        slideId: slide.id,
      })
      continue
    }

    if (!layout) {
      issues.push({
        message: `Layout "${slide.layoutId}" is not registered.`,
        slideId: slide.id,
      })
      continue
    }

    const allowedKeys = new Set(layout.slotSchema.map((field) => field.key))
    const invalidKeys = Object.keys(slide.slots).filter((key) => !allowedKeys.has(key))
    if (invalidKeys.length > 0) {
      issues.push({
        message: `Unknown slots will be ignored: ${invalidKeys.join(', ')}`,
        slideId: slide.id,
      })
    }
  }

  return issues
}
