import { describe, expect, it } from 'vitest'

import { getDeckIssues, sanitizeSlotsForLayout } from './deck-validation'

describe('sanitizeSlotsForLayout', () => {
  it('returns an empty object for unknown layouts', () => {
    expect(
      sanitizeSlotsForLayout(
        {
          title: 'Keep me',
        },
        'missing-layout'
      )
    ).toEqual({})
  })

  it('drops slots that are not defined in the current layout schema', () => {
    expect(
      sanitizeSlotsForLayout(
        {
          headerTitle: 'Visible',
          title: 'Drop me',
        },
        'header-body-footer'
      )
    ).toEqual({
      headerTitle: 'Visible',
    })
  })
})

describe('getDeckIssues', () => {
  it('reports slides that reference deleted or unregistered layouts', () => {
    expect(
      getDeckIssues({
        slides: [
          {
            id: 'slide-1',
            layoutId: 'missing-layout',
            slots: {},
          },
        ],
      })
    ).toEqual([
      {
        message: 'Layout "missing-layout" is not registered.',
        slideId: 'slide-1',
      },
    ])
  })
})
