import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import { buildSlotNodes } from './buildSlotNodes'

describe('buildSlotNodes', () => {
  it('uses slot schema placeholders for prompt fields', () => {
    const masterConfig = createDefaultMasterConfig()
    const nodes = buildSlotNodes(
      {
        id: 'slide-1',
        layoutId: 'two-column',
        slots: {},
      },
      masterConfig.frame,
      masterConfig.tokens
    )

    const markup = renderToStaticMarkup(<>{nodes.left}{nodes.right}</>)

    expect(markup).toContain('Left Column')
    expect(markup).toContain('Right Column')
  })

  it('does not inject frame-bound slots when that frame item is disabled', () => {
    const masterConfig = createDefaultMasterConfig()
    masterConfig.frame.header = {
      ...masterConfig.frame.header,
      subtitle: undefined,
    }

    const nodes = buildSlotNodes(
      {
        id: 'slide-1',
        layoutId: 'title-only',
        slots: {
          subtitle: 'Should not render',
          title: 'Visible title',
        },
      },
      masterConfig.frame,
      masterConfig.tokens
    )

    const markup = renderToStaticMarkup(<>{nodes.subtitle}{nodes.title}</>)

    expect(markup).not.toContain('Should not render')
    expect(markup).toContain('Visible title')
  })

  it('injects footer-bound slot text into the rendered frame', () => {
    const masterConfig = createDefaultMasterConfig()
    const nodes = buildSlotNodes(
      {
        id: 'slide-1',
        layoutId: 'header-body-footer',
        slots: {
          footerLeft: 'Footer Value',
        },
      },
      masterConfig.frame,
      masterConfig.tokens
    )

    const markup = renderToStaticMarkup(<>{nodes.footer}</>)

    expect(markup).toContain('Footer Value')
  })

  it('uses placeholders for active narration bindings without input text', () => {
    const masterConfig = createDefaultMasterConfig()
    masterConfig.frame.narrationBar = { text: '' }
    const nodes = buildSlotNodes(
      {
        id: 'slide-1',
        layoutId: 'blank-canvas',
        slots: {},
      },
      masterConfig.frame,
      masterConfig.tokens
    )

    const markup = renderToStaticMarkup(<>{nodes.narrationBar}</>)

    expect(markup).toContain('Narration')
  })
})
