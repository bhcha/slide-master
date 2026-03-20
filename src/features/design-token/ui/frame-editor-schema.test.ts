import { describe, expect, it } from 'vitest'

import {
  getFrameEditorSegmentValue,
  getFrameEditorToggleChecked,
  getFrameEditorToggleValue,
  getVisibleFrameEditorSections,
} from './frame-editor-schema'

describe('getVisibleFrameEditorSections', () => {
  it('returns only the sections enabled by layout features', () => {
    const sections = getVisibleFrameEditorSections(
      {
        narrationBar: true,
      },
      {}
    )

    expect(sections.map((section) => section.title)).toEqual(['Narration Bar'])
  })

  it('shows nested tag style controls only when the tag frame item is active', () => {
    const hiddenSections = getVisibleFrameEditorSections(
      {
        header: true,
      },
      {
        header: {
          align: 'center',
        },
      }
    )
    const visibleSections = getVisibleFrameEditorSections(
      {
        header: true,
      },
      {
        header: {
          align: 'center',
          tag: { text: '', variant: 'badge' },
        },
      }
    )

    expect(hiddenSections[0].fields.some((field) => field.kind === 'segment' && field.path.join('.') === 'header.tag.variant')).toBe(false)
    expect(visibleSections[0].fields.some((field) => field.kind === 'segment' && field.path.join('.') === 'header.tag.variant')).toBe(true)
  })

  it('reads segment values from known frame paths', () => {
    expect(
      getFrameEditorSegmentValue(
        {
          footer: { align: 'center' },
          header: { align: 'left', tag: { text: '', variant: 'text' } },
        },
        ['header', 'tag', 'variant']
      )
    ).toBe('text')
    expect(
      getFrameEditorSegmentValue(
        {
          footer: { align: 'center' },
        },
        ['footer', 'align']
      )
    ).toBe('center')
  })

  it('reads toggle checked state from known frame paths', () => {
    expect(
      getFrameEditorToggleChecked(
        {
          footer: { left: { text: '' } },
          header: { borderBottom: false, title: { text: '' } },
          narrationBar: { text: '' },
        },
        ['header', 'title']
      )
    ).toBe(true)
    expect(
      getFrameEditorToggleChecked(
        {
          header: { borderBottom: false },
        },
        ['header', 'borderBottom']
      )
    ).toBe(false)
  })

  it('converts toggle events into frame override payloads', () => {
    expect(
      getFrameEditorToggleValue(
        {
          header: { tag: { text: '', variant: 'text' } },
        },
        ['header', 'tag'],
        true
      )
    ).toEqual({ text: '', variant: 'text' })
    expect(
      getFrameEditorToggleValue(
        {},
        ['narrationBar'],
        true
      )
    ).toEqual({ text: '' })
    expect(
      getFrameEditorToggleValue(
        {},
        ['footer', 'borderTop'],
        false
      )
    ).toBe(false)
  })
})
