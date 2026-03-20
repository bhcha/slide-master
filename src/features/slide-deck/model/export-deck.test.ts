import { describe, expect, it } from 'vitest'

import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import {
  exportDeckAsJson,
  exportDeckAsMarkdown,
  exportIntegratedBundle,
  exportMasterBundle,
} from './export-deck'
import type { DeckConfig } from './types'

describe('exportDeckAsJson', () => {
  it('filters unknown slots and reports issues', () => {
    const masterConfig = createDefaultMasterConfig()
    const deck: DeckConfig = {
      slides: [
        {
          id: 'slide-1',
          layoutId: 'title-only',
          slots: {
            invalidKey: 'should be removed',
            subtitle: 'Subtitle',
            title: 'Hello',
          },
        },
      ],
    }

    const exported = exportDeckAsJson(deck, masterConfig)

    expect(exported.slides[0].content).toEqual({
      subtitle: 'Subtitle',
      title: 'Hello',
    })
    expect(exported.issues).toContain('Unknown slots will be ignored: invalidKey')
  })

  it('returns empty content for unregistered layouts', () => {
    const masterConfig = createDefaultMasterConfig()
    const deck: DeckConfig = {
      slides: [
        {
          id: 'slide-1',
          layoutId: 'missing-layout',
          slots: {
            title: 'Ignored',
          },
        },
      ],
    }

    const exported = exportDeckAsJson(deck, masterConfig)

    expect(exported.slides[0].content).toEqual({})
    expect(exported.issues).toContain('Layout "missing-layout" is not registered.')
  })

  it('uses slot grouping metadata for narration instead of hardcoded keys', () => {
    const masterConfig = createDefaultMasterConfig()
    const deck: DeckConfig = {
      slides: [
        {
          id: 'slide-1',
          layoutId: 'title-only',
          slots: {
            narration: 'Speaker note',
            title: 'Hello',
          },
        },
      ],
    }

    const exported = exportDeckAsJson(deck, masterConfig)

    expect(exported.slides[0].content).toEqual({
      title: 'Hello',
    })
    expect(exported.slides[0].narration).toBe('Speaker note')
  })
})

describe('exportDeckAsMarkdown', () => {
  it('includes validation notes when issues exist', () => {
    const masterConfig = createDefaultMasterConfig()
    const deck: DeckConfig = {
      slides: [
        {
          id: 'slide-1',
          layoutId: '',
          slots: {},
        },
      ],
    }

    const markdown = exportDeckAsMarkdown(deck, masterConfig)

    expect(markdown).toContain('## Validation Notes')
    expect(markdown).toContain('Layout is not selected.')
  })
})

describe('integrated export bundles', () => {
  it('exports master-only bundle with css and config', () => {
    const masterConfig = createDefaultMasterConfig()
    const bundle = exportMasterBundle(masterConfig)

    expect(bundle.masterConfig).toEqual(masterConfig)
    expect(bundle.css).toContain('--slide-color-primary')
  })

  it('exports integrated bundle with master, deck, and guide', () => {
    const masterConfig = createDefaultMasterConfig()
    const deck: DeckConfig = {
      slides: [
        {
          id: 'slide-1',
          layoutId: 'title-only',
          slots: {
            title: 'Hello',
          },
        },
      ],
    }

    const bundle = exportIntegratedBundle(deck, masterConfig)

    expect(bundle.master.css).toContain('--slide-color-primary')
    expect(bundle.deck.slides).toHaveLength(1)
    expect(bundle.guide).toContain('# Slide Deck Export Guide')
  })
})
