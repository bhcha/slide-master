import type { LayoutRenderProps, TitleOnlySlots } from '@/features/layout-registry/model/types'
import { SlideShell } from '../SlideShell'

export function TitleOnlyLayout({
  slots,
  tokens,
}: LayoutRenderProps<TitleOnlySlots>) {
  return (
    <SlideShell narrationBar={slots.narrationBar} tokens={tokens}>
      <div
        style={{
          alignContent: 'center',
          display: 'grid',
          gap: tokens.spacing.stackMd,
          height: '100%',
          justifyItems: slots.align === 'left' ? 'start' : 'center',
          paddingLeft: tokens.spacing.pageX,
          paddingRight: tokens.spacing.pageX,
          textAlign: slots.align === 'left' ? 'left' : 'center',
        }}
      >
        {slots.tag}
        {slots.title}
        {slots.subtitle}
      </div>
    </SlideShell>
  )
}
