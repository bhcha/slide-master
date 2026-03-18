import type { FrameConfig } from './types'

export const SLIDE_WIDTH = 1280
export const SLIDE_HEIGHT = 720

export const defaultFrameConfig: FrameConfig = {
  footer: {
    align: 'left',
    borderTop: true,
    left: { text: 'Slide Master' },
    right: { text: 'Token Showcase' },
  },
  header: {
    align: 'center',
    borderBottom: true,
    tag: { text: 'PREVIEW', variant: 'badge' },
    title: { text: '슬라이드 마스터 프리뷰' },
  },
}
