import { describe, expect, it } from 'vitest'

import { baseSlideTokens } from '@/features/design-token/model'
import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import type { FrameConfig } from '@/features/slide-master/model/types'
import {
  exportMasterStylesheet,
  exportSlideStylesheet,
  exportTokensAsCssVariables,
} from './export-tokens'

describe('exportTokensAsCssVariables', () => {
  it('uses baseSlideTokens by default', () => {
    const css = exportTokensAsCssVariables()
    expect(css).toContain('--slide-color-primary')
    expect(css).toContain(baseSlideTokens.colors.primary)
  })

  it('reflects custom tokens when provided', () => {
    const custom = {
      ...baseSlideTokens,
      colors: { ...baseSlideTokens.colors, primary: '#ff0000' },
    }
    const css = exportTokensAsCssVariables(custom)
    expect(css).toContain('#ff0000')
    expect(css).not.toContain(baseSlideTokens.colors.primary)
  })

  it('includes badge/narration derived variables', () => {
    const css = exportTokensAsCssVariables()
    expect(css).toContain('--slide-badge-font-size')
    expect(css).toContain('--slide-badge-padding-y')
    expect(css).toContain('--slide-narration-padding-y')
  })
})

describe('exportSlideStylesheet', () => {
  it('includes tokens, layout, and typography sections', () => {
    const css = exportSlideStylesheet()
    expect(css).toContain('/* === Slide Master Tokens === */')
    expect(css).toContain('/* === Layout Structure === */')
    expect(css).toContain('/* === Typography Rules === */')
    expect(css).not.toContain('/* === Content Utilities === */')
  })

  it('includes utilities only when requested', () => {
    const css = exportSlideStylesheet({ includeUtilities: true })
    expect(css).toContain('/* === Content Utilities === */')
    expect(css).toContain('.slide .card')
  })

  it('reflects custom tokens', () => {
    const custom = {
      ...baseSlideTokens,
      colors: { ...baseSlideTokens.colors, background: '#000000' },
    }
    const css = exportSlideStylesheet({ tokens: custom })
    expect(css).toContain('#000000')
  })

  it('reflects frame border settings', () => {
    const frame: FrameConfig = {
      header: { borderBottom: false },
      footer: { borderTop: false },
    }
    const css = exportSlideStylesheet({ frame })
    expect(css).toContain('border-bottom: none')
    expect(css).toContain('border-top: none')
  })

  it('reflects frame alignment', () => {
    const frame: FrameConfig = {
      header: { align: 'left' },
      footer: { align: 'center' },
    }
    const css = exportSlideStylesheet({ frame })
    expect(css).toContain('justify-items: start')
    expect(css).toContain('justify-content: center')
  })

  it('uses selector mappings for every typography role', () => {
    const css = exportSlideStylesheet()
    expect(css).toContain('.slide h1, .slide .heading')
    expect(css).toContain('.slide h2, .slide .subheading')
    expect(css).toContain('.slide p, .slide .body')
    expect(css).toContain('.slide small, .slide .small')
    expect(css).toContain('.slide .caption, .slide-header p, .slide-footer p')
    expect(css).toContain('.slide code, .slide pre, .slide .code')
  })

  it('uses badge CSS variables not hardcoded values', () => {
    const css = exportSlideStylesheet()
    expect(css).toContain('var(--slide-badge-font-size)')
    expect(css).toContain('var(--slide-badge-padding-y)')
    expect(css).toContain('var(--slide-radius-xl)')
    // should NOT have hardcoded badge values
    expect(css).not.toMatch(/border-radius: 999px/)
    expect(css).not.toMatch(/font-size: 14px/)
    expect(css).not.toMatch(/padding: 6px 16px/)
  })

  it('narration bar uses CSS variables', () => {
    const css = exportSlideStylesheet()
    expect(css).toContain('var(--slide-narration-padding-y)')
    expect(css).not.toMatch(/padding: 12px 24px/)
  })
})

describe('exportMasterStylesheet', () => {
  it('includes utilities by default for integrated exports', () => {
    const css = exportMasterStylesheet(createDefaultMasterConfig())
    expect(css).toContain('/* === Content Utilities === */')
  })

  it('omits utilities when explicitly disabled', () => {
    const css = exportMasterStylesheet(createDefaultMasterConfig(), {
      includeUtilities: false,
    })
    expect(css).not.toContain('/* === Content Utilities === */')
    expect(css).not.toContain('.slide .card')
  })

  it('includes registry-driven layout variants', () => {
    const css = exportMasterStylesheet(createDefaultMasterConfig())
    expect(css).toContain('.layout-title-only .slide')
    expect(css).toContain('.layout-two-column .slide-body')
    expect(css).toContain('.layout-blank-canvas .slide')
  })

  it('includes layout token overrides', () => {
    const config = createDefaultMasterConfig()
    config.layouts['title-only'] = {
      tokenOverrides: {
        colors: {
          text: '#123456',
        },
      },
    }

    const css = exportMasterStylesheet(config)
    expect(css).toContain('.layout-title-only')
    expect(css).toContain('#123456')
  })
})
