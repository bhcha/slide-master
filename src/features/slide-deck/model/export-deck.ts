import { exportMasterStylesheet } from '@/features/design-token/model/export-tokens'
import { getAllLayouts } from '@/features/layout-registry/model/registry'
import type { MasterConfig } from '@/features/slide-master/model/types'
import { layoutSlotSchema } from './slot-schema'
import type { DeckConfig } from './types'

export type DeckExportData = {
  css: string
  masterConfig: MasterConfig
  slides: Array<{
    id: string
    layoutClass: string
    layoutId: string
    slots: Record<string, string>
  }>
}

export function exportDeckAsJson(
  deck: DeckConfig,
  masterConfig: MasterConfig
): DeckExportData {
  return {
    css: exportMasterStylesheet(masterConfig),
    masterConfig,
    slides: deck.slides.map((s) => ({
      id: s.id,
      layoutClass: `layout-${s.layoutId}`,
      layoutId: s.layoutId,
      slots: s.slots,
    })),
  }
}

export function exportDeckAsCss(masterConfig: MasterConfig): string {
  return exportMasterStylesheet(masterConfig)
}

export function exportDeckAsMarkdown(
  deck: DeckConfig,
  masterConfig: MasterConfig
): string {
  const layouts = getAllLayouts()
  const css = exportMasterStylesheet(masterConfig)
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

  // Layout reference
  lines.push('## Available Layouts')
  lines.push('')
  for (const layout of layouts) {
    const schema = layoutSlotSchema[layout.id]
    lines.push(`### ${layout.label}`)
    lines.push(`- CSS class: \`layout-${layout.id}\``)
    lines.push(`- Features: ${[layout.features.header && 'header', layout.features.footer && 'footer', layout.features.narrationBar && 'narration'].filter(Boolean).join(', ') || 'content only'}`)
    if (schema) {
      lines.push(`- Slots: ${schema.map((f) => f.key).join(', ')}`)
    }
    lines.push('')

    // HTML example
    if (layout.id === 'header-body-footer') {
      lines.push('```html')
      lines.push('<div class="layout-header-body-footer">')
      lines.push('  <div class="slide">')
      lines.push('    <div class="slide-header">')
      lines.push('      <span class="badge">TAG</span>')
      lines.push('      <h1>Title</h1>')
      lines.push('      <p>Subtitle</p>')
      lines.push('    </div>')
      lines.push('    <div class="slide-body">')
      lines.push('      <p>Body content</p>')
      lines.push('    </div>')
      lines.push('    <div class="slide-footer">')
      lines.push('      <p>Left</p>')
      lines.push('      <p>Right</p>')
      lines.push('    </div>')
      lines.push('  </div>')
      lines.push('</div>')
      lines.push('```')
    } else if (layout.id === 'title-only') {
      lines.push('```html')
      lines.push('<div class="layout-title-only">')
      lines.push('  <div class="slide">')
      lines.push('    <div class="slide-body">')
      lines.push('      <h1>Title</h1>')
      lines.push('      <p>Subtitle</p>')
      lines.push('    </div>')
      lines.push('  </div>')
      lines.push('</div>')
      lines.push('```')
    } else if (layout.id === 'two-column') {
      lines.push('```html')
      lines.push('<div class="layout-two-column">')
      lines.push('  <div class="slide">')
      lines.push('    <div class="slide-header">...</div>')
      lines.push('    <div class="slide-body">')
      lines.push('      <div>Left column</div>')
      lines.push('      <div>Right column</div>')
      lines.push('    </div>')
      lines.push('    <div class="slide-footer">...</div>')
      lines.push('  </div>')
      lines.push('</div>')
      lines.push('```')
    } else if (layout.id === 'blank-canvas') {
      lines.push('```html')
      lines.push('<div class="layout-blank-canvas">')
      lines.push('  <div class="slide">')
      lines.push('    <div class="slide-body">Full content area</div>')
      lines.push('  </div>')
      lines.push('</div>')
      lines.push('```')
    }
    lines.push('')
  }

  // Slides
  lines.push('## Slides')
  lines.push('')
  for (let i = 0; i < deck.slides.length; i++) {
    const slide = deck.slides[i]
    const layoutLabel = layouts.find((l) => l.id === slide.layoutId)?.label ?? slide.layoutId
    lines.push(`### Slide ${i + 1}: ${layoutLabel}`)
    lines.push(`- Layout: \`${slide.layoutId}\` (class: \`layout-${slide.layoutId}\`)`)
    lines.push('')
    const filledSlots = Object.entries(slide.slots).filter(([, v]) => v)
    if (filledSlots.length > 0) {
      lines.push('| Slot | Content |')
      lines.push('|------|---------|')
      for (const [key, value] of filledSlots) {
        lines.push(`| ${key} | ${value.replace(/\n/g, ' ')} |`)
      }
    } else {
      lines.push('*No content defined*')
    }
    lines.push('')
  }

  // CSS reference
  lines.push('## CSS Stylesheet')
  lines.push('')
  lines.push('```css')
  lines.push(css)
  lines.push('```')

  return lines.join('\n')
}
