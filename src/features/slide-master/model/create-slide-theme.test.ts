import { describe, expect, it } from 'vitest'

import { baseSlideTokens } from '@/features/design-token/model'
import { createSlideTheme } from './create-slide-theme'

describe('createSlideTheme', () => {
  it('returns baseSlideTokens with no overrides', () => {
    const theme = createSlideTheme()
    expect(theme).toEqual(baseSlideTokens)
  })

  it('shallow merges colors', () => {
    const theme = createSlideTheme({ colors: { primary: '#ff0000' } })
    expect(theme.colors.primary).toBe('#ff0000')
    expect(theme.colors.background).toBe(baseSlideTokens.colors.background)
  })

  it('deep merges typography without losing sibling keys', () => {
    const theme = createSlideTheme({
      typography: { heading: { fontSize: 72 } },
    })
    expect(theme.typography.heading.fontSize).toBe(72)
    expect(theme.typography.heading.fontWeight).toBe(
      baseSlideTokens.typography.heading.fontWeight
    )
    expect(theme.typography.body).toEqual(baseSlideTokens.typography.body)
  })

  it('deep merges spacing partially', () => {
    const theme = createSlideTheme({ spacing: { pageX: 100 } })
    expect(theme.spacing.pageX).toBe(100)
    expect(theme.spacing.pageY).toBe(baseSlideTokens.spacing.pageY)
  })
})
