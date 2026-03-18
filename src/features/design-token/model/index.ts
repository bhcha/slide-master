export type SlideTokens = {
  colors: {
    accent: string
    background: string
    foreground: string
    muted: string
  }
  radius: {
    lg: number
    md: number
    xl: number
  }
  spacing: {
    footerHeight: number
    headerHeight: number
    itemGap: number
    pageX: number
    pageY: number
    sectionGap: number
  }
  typography: {
    bodyFont: string
    bodySize: number
    captionSize: number
    monoFont: string
    titleFont: string
    titleSize: number
  }
}

export const baseSlideTokens: SlideTokens = {
  colors: {
    accent: '#6b7a3d',
    background: '#f5f0eb',
    foreground: '#1f1f1f',
    muted: '#667085',
  },
  radius: {
    lg: 20,
    md: 12,
    xl: 28,
  },
  spacing: {
    footerHeight: 96,
    headerHeight: 120,
    itemGap: 16,
    pageX: 72,
    pageY: 48,
    sectionGap: 24,
  },
  typography: {
    bodyFont: 'Pretendard',
    bodySize: 28,
    captionSize: 20,
    monoFont: 'JetBrains Mono',
    titleFont: 'Pretendard',
    titleSize: 48,
  },
}

