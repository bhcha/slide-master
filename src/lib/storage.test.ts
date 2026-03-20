import { describe, expect, it } from 'vitest'

import { migrateProjectFile, newProject } from './storage'

describe('project file migration', () => {
  it('creates new projects in the current version', () => {
    expect(newProject().version).toBe(2)
  })

  it('accepts only explicit current-version project files as current format', () => {
    const migrated = migrateProjectFile({
      css: '/* css */',
      deck: { slides: [] },
      master: newProject().master,
      version: 2,
    })

    expect(migrated.version).toBe(2)
  })

  it('migrates v1 project files to version 2', () => {
    const migrated = migrateProjectFile({
      deck: {
        slides: [
          {
            content: { title: 'Hello' },
            id: 'slide-1',
            layoutId: 'title-only',
            narration: 'Speaker note',
            prompts: { bodyPrompt: 'Ignored for this layout' },
          },
        ],
      },
      master: {
        masterConfig: newProject().master,
      },
    })

    expect(migrated.version).toBe(2)
    expect(migrated.deck.slides[0]).toEqual({
      id: 'slide-1',
      layoutId: 'title-only',
      slots: {
        bodyPrompt: 'Ignored for this layout',
        narration: 'Speaker note',
        title: 'Hello',
      },
    })
  })

  it('migrates legacy master-only files to version 2', () => {
    const { master } = newProject()
    const migrated = migrateProjectFile({
      frame: master.frame,
      layouts: master.layouts,
      tokens: master.tokens,
    })

    expect(migrated.version).toBe(2)
    expect(migrated.deck).toEqual({ slides: [] })
    expect(migrated.master).toEqual(master)
  })

  it('rejects current-shape files without an explicit version', () => {
    expect(() =>
      migrateProjectFile({
        css: '/* css */',
        deck: { slides: [] },
        master: newProject().master,
      })
    ).toThrow('Unrecognized file format')
  })
})
