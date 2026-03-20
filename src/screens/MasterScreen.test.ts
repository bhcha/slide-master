import { describe, expect, it } from 'vitest'

import { DEFAULT_LAYOUT_ID } from '@/features/layout-registry/model/constants'
import { getPreferredLayoutId, getResolvedLayoutId } from './MasterScreen'

describe('MasterScreen layout fallback', () => {
  it('prefers the default layout when it is registered', () => {
    const layouts = [
      { id: 'title-only' },
      { id: DEFAULT_LAYOUT_ID },
      { id: 'two-column' },
    ]

    expect(getPreferredLayoutId(layouts)).toBe(DEFAULT_LAYOUT_ID)
  })

  it('falls back to the first registered layout when the default layout is missing', () => {
    const layouts = [
      { id: 'title-only' },
      { id: 'two-column' },
    ]

    expect(getPreferredLayoutId(layouts)).toBe('title-only')
  })

  it('resolves an unknown selected layout to the preferred fallback', () => {
    const layouts = [
      { id: 'title-only' },
      { id: 'two-column' },
    ]

    expect(getResolvedLayoutId('missing-layout', layouts)).toBe('title-only')
  })

  it('returns an empty layout id when nothing is registered', () => {
    expect(getPreferredLayoutId([])).toBe('')
    expect(getResolvedLayoutId('missing-layout', [])).toBe('')
  })
})
