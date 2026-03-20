import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { createDefaultMasterConfig } from '@/features/slide-master/model/default-config'
import { renderMasterFrame } from './render-master-frame'

describe('renderMasterFrame', () => {
  it('renders header and footer items from metadata definitions', () => {
    const master = createDefaultMasterConfig()
    master.frame.header = {
      ...master.frame.header,
      subtitle: { text: 'Subtitle' },
      tag: { text: 'Tag', variant: 'badge' },
      title: { text: 'Title' },
    }
    master.frame.footer = {
      ...master.frame.footer,
      left: { text: 'Left' },
      right: { text: 'Right' },
    }

    const { footer, header } = renderMasterFrame(master.frame, master.tokens)
    const markup = renderToStaticMarkup(<>{header}{footer}</>)

    expect(markup).toContain('Tag')
    expect(markup).toContain('Title')
    expect(markup).toContain('Subtitle')
    expect(markup).toContain('Left')
    expect(markup).toContain('Right')
  })

  it('renders the standalone tag node consistently with the header tag item', () => {
    const master = createDefaultMasterConfig()
    master.frame.header = {
      ...master.frame.header,
      tag: { text: 'Preview Tag', variant: 'text' },
    }

    const { tag } = renderMasterFrame(master.frame, master.tokens)
    const markup = renderToStaticMarkup(<>{tag}</>)

    expect(markup).toContain('Preview Tag')
  })
})
