import { describe, expect, it } from 'vitest'

import { TYPOGRAPHY_ROLE_DEFINITIONS, typography } from '@/features/design-token/model'

describe('TYPOGRAPHY_ROLE_DEFINITIONS', () => {
  it('stays aligned with the exported default typography tokens', () => {
    expect(TYPOGRAPHY_ROLE_DEFINITIONS.map((definition) => definition.role)).toEqual(
      Object.keys(typography)
    )
  })

  it('provides selectors for every role used by CSS export', () => {
    for (const definition of TYPOGRAPHY_ROLE_DEFINITIONS) {
      expect(definition.selector).toContain('.slide')
      expect(definition.colorVar).toContain('--slide-color-')
    }
  })
})
