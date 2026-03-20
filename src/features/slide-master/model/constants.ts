import type { FrameConfig } from './types'

export const SLIDE_WIDTH = 1280
export const SLIDE_HEIGHT = 720

export const defaultFrameConfig: FrameConfig = {
  footer: {
    align: 'left',
    borderTop: true,
    left: { text: '' },
    right: { text: '' },
  },
  header: {
    align: 'center',
    borderBottom: true,
    tag: { text: '', variant: 'badge' },
    title: { text: '' },
  },
}
