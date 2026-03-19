import type { BlankCanvasSlots, LayoutRenderProps } from '@/features/layout-registry/model/types'
import { SlideShell } from '../SlideShell'

export function BlankCanvasLayout({
  slots,
  tokens,
}: LayoutRenderProps<BlankCanvasSlots>) {
  return (
    <SlideShell narrationBar={slots.narrationBar} tokens={tokens}>
      <div
        style={{
          height: '100%',
          overflow: 'hidden',
          padding: `${tokens.spacing.pageY}px ${tokens.spacing.pageX}px`,
        }}
      >
        {slots.content}
      </div>
    </SlideShell>
  )
}
