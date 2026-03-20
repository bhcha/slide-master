import { describe, expect, it } from 'vitest'

import { getSlotFieldGroup } from './slot-fields'

describe('getSlotFieldGroup', () => {
  it('defaults prompt fields to the prompt group', () => {
    expect(
      getSlotFieldGroup({
        key: 'bodyPrompt',
        label: 'Body',
        type: 'prompt',
      })
    ).toBe('prompt')
  })

  it('defaults content fields to the content group', () => {
    expect(
      getSlotFieldGroup({
        key: 'title',
        label: 'Title',
        type: 'content',
      })
    ).toBe('content')
  })

  it('respects explicit narration grouping metadata', () => {
    expect(
      getSlotFieldGroup({
        group: 'narration',
        key: 'speakerNotes',
        label: 'Narration',
        type: 'content',
      })
    ).toBe('narration')
  })
})
