import { exportMasterStylesheet } from '@/features/design-token/model/export-tokens'
import { getAllLayouts, getLayout } from '@/features/layout-registry/model/registry'
import { getSlotFieldGroup } from '@/features/layout-registry/model/slot-fields'
import type { SlotFieldDef } from '@/features/layout-registry/model/types'
import type { MasterConfig } from '@/features/slide-master/model/types'
import { getDeckIssues, sanitizeDeckConfig } from './deck-validation'
import type { DeckConfig } from './types'

export type DeckExportSlide = {
  content: Record<string, string>
  id: string
  layoutClass: string
  layoutId: string
  narration?: string
  prompts: Record<string, string>
}

export type DeckExportData = {
  css: string
  issues: string[]
  masterConfig: MasterConfig
  slides: DeckExportSlide[]
}

export type MasterExportBundle = {
  css: string
  masterConfig: MasterConfig
}

export type DeckOnlyExportBundle = {
  issues: string[]
  slides: DeckExportSlide[]
}

export type IntegratedExportBundle = {
  deck: DeckOnlyExportBundle
  guide: string
  master: MasterExportBundle
}

function splitSlots(layoutId: string, slots: Record<string, string>): { content: Record<string, string>; narration?: string; prompts: Record<string, string> } {
  const layout = getLayout(layoutId)
  const schema: SlotFieldDef[] = layout?.slotSchema ?? []
  const content: Record<string, string> = {}
  const prompts: Record<string, string> = {}
  let narration: string | undefined
  for (const field of schema) {
    const value = slots[field.key]
    if (!value) continue
    if (getSlotFieldGroup(field) === 'narration') {
      narration = value
    } else if (getSlotFieldGroup(field) === 'prompt') {
      prompts[field.key] = value
    } else {
      content[field.key] = value
    }
  }
  return { content, narration, prompts }
}

export function exportDeckAsJson(
  deck: DeckConfig,
  masterConfig: MasterConfig
): DeckExportData {
  const sanitizedDeck = sanitizeDeckConfig(deck)
  return {
    css: exportMasterStylesheet(masterConfig, { includeUtilities: true }),
    issues: getDeckIssues(deck).map((issue) => issue.message),
    masterConfig,
    slides: sanitizedDeck.slides.map((s) => {
      const { content, narration, prompts } = splitSlots(s.layoutId, s.slots)
      return {
        content,
        id: s.id,
        layoutClass: `layout-${s.layoutId}`,
        layoutId: s.layoutId,
        ...(narration ? { narration } : {}),
        prompts,
      }
    }),
  }
}

export function exportDeckAsCss(masterConfig: MasterConfig): string {
  return exportMasterStylesheet(masterConfig, { includeUtilities: true })
}

export function exportMasterBundle(masterConfig: MasterConfig): MasterExportBundle {
  return {
    css: exportMasterStylesheet(masterConfig, { includeUtilities: true }),
    masterConfig,
  }
}

export function exportDeckBundle(
  deck: DeckConfig,
  masterConfig: MasterConfig
): DeckOnlyExportBundle {
  const data = exportDeckAsJson(deck, masterConfig)
  return {
    issues: data.issues,
    slides: data.slides,
  }
}

export function exportIntegratedBundle(
  deck: DeckConfig,
  masterConfig: MasterConfig
): IntegratedExportBundle {
  return {
    deck: exportDeckBundle(deck, masterConfig),
    guide: exportDeckAsMarkdown(deck, masterConfig),
    master: exportMasterBundle(masterConfig),
  }
}

export function exportDeckAsMarkdown(
  deck: DeckConfig,
  masterConfig: MasterConfig
): string {
  const sanitizedDeck = sanitizeDeckConfig(deck)
  const issues = getDeckIssues(deck)
  const layouts = getAllLayouts()
  const css = exportMasterStylesheet(masterConfig, { includeUtilities: true })
  const lines: string[] = []

  lines.push('# Slide Deck Export Guide')
  lines.push('')
  lines.push('## How to Use')
  lines.push('')
  lines.push('1. Include the exported CSS in your project (`<style>` tag or CSS file)')
  lines.push('2. Use the HTML structure below for each slide')
  lines.push('3. Add layout class (e.g., `layout-title-only`) to the wrapper `<div>`')
  lines.push('4. The CSS handles all styling — no inline styles needed')
  lines.push('')
  lines.push('## Important Rules')
  lines.push('')
  lines.push('- **Only render slots that have values in the slide data.** If a slot (e.g., footerLeft, footerRight, narration) is not present in the slide\'s `content` or `prompts`, do NOT render that HTML element at all. Leave it empty.')
  lines.push('- **Do NOT invent or add content** that is not specified in the slide data.')
  lines.push('- **`content` fields** contain fixed text — render them exactly as-is.')
  lines.push('- **`prompts` fields** contain instructions for AI content generation — use them to create appropriate HTML content using the available CSS classes.')
  lines.push('')

  if (issues.length > 0) {
    lines.push('## Validation Notes')
    lines.push('')
    for (const issue of issues) {
      lines.push(`- Slide \`${issue.slideId}\`: ${issue.message}`)
    }
    lines.push('')
  }

  // Layout reference
  lines.push('## Available Layouts')
  lines.push('')
  for (const layout of layouts) {
    lines.push(`### ${layout.label}`)
    lines.push(`- CSS class: \`layout-${layout.id}\``)
    lines.push(`- Features: ${[layout.features.header && 'header', layout.features.footer && 'footer', layout.features.narrationBar && 'narration'].filter(Boolean).join(', ') || 'content only'}`)
    lines.push(`- Slots: ${layout.slotSchema.map((f) => f.key).join(', ')}`)
    lines.push('')
    lines.push('```html')
    lines.push(layout.exportHtmlExample())
    lines.push('```')
    lines.push('')
  }

  // Slides
  lines.push('## Slides')
  lines.push('')
  for (let i = 0; i < sanitizedDeck.slides.length; i++) {
    const slide = sanitizedDeck.slides[i]
    const layoutLabel = layouts.find((l) => l.id === slide.layoutId)?.label ?? slide.layoutId
    lines.push(`### Slide ${i + 1}: ${layoutLabel}`)
    lines.push(`- Layout: \`${slide.layoutId}\` (class: \`layout-${slide.layoutId}\`)`)
    lines.push('')
    const { content, prompts } = splitSlots(slide.layoutId, slide.slots)
    const contentEntries = Object.entries(content).filter(([, v]) => v)
    const promptEntries = Object.entries(prompts).filter(([, v]) => v)

    if (contentEntries.length > 0) {
      lines.push('**Content (fixed text):**')
      lines.push('')
      lines.push('| Slot | Value |')
      lines.push('|------|-------|')
      for (const [key, value] of contentEntries) {
        lines.push(`| ${key} | ${value.replace(/\n/g, ' ')} |`)
      }
    }
    lines.push('')

    if (promptEntries.length > 0) {
      lines.push('**Prompts (for AI generation):**')
      lines.push('')
      lines.push('| Slot | Prompt |')
      lines.push('|------|--------|')
      for (const [key, value] of promptEntries) {
        lines.push(`| ${key} | ${value.replace(/\n/g, ' ')} |`)
      }
      lines.push('')
    }

    if (contentEntries.length === 0 && promptEntries.length === 0) {
      lines.push('*No content defined*')
      lines.push('')
    }
  }

  // CSS reference
  lines.push('## CSS Stylesheet')
  lines.push('')
  lines.push('```css')
  lines.push(css)
  lines.push('```')

  return lines.join('\n')
}
