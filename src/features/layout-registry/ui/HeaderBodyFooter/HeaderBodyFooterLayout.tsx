import type { CSSProperties } from 'react'

import type { LayoutRenderProps } from '@/features/layout-registry/model/types'
import type { HeaderBodyFooterSlots } from '@/features/layout-registry/model/types'
import { SlideShell } from '../SlideShell'

const stackStyle = (gap: number): CSSProperties => ({
  display: 'grid',
  gap,
})

export function HeaderBodyFooterLayout({
  slots,
  tokens,
}: LayoutRenderProps<HeaderBodyFooterSlots>) {
  const showHeaderBorder = slots.headerBorderBottom !== false
  const showFooterBorder = slots.footerBorderTop !== false

  return (
    <SlideShell narrationBar={slots.narrationBar} tokens={tokens}>
      <div
        style={{
          display: 'grid',
          gridTemplateRows: 'auto minmax(0, 1fr) auto',
          height: '100%',
          paddingLeft: tokens.spacing.pageX,
          paddingRight: tokens.spacing.pageX,
        }}
      >
        <header
          style={{
            ...stackStyle(tokens.spacing.itemGap),
            alignContent: 'center',
            borderBottom: showHeaderBorder
              ? `1px solid ${tokens.colors.border}`
              : 'none',
            minHeight: tokens.spacing.headerHeight,
            paddingBottom: tokens.spacing.sectionGap,
            paddingTop: tokens.spacing.pageY,
          }}
        >
          {slots.header}
        </header>

        <main
          style={{
            ...stackStyle(tokens.spacing.sectionGap),
            alignContent: 'start',
            minHeight: 0,
            overflow: 'hidden',
            paddingBottom: tokens.spacing.sectionGap,
            paddingTop: tokens.spacing.sectionGap,
          }}
        >
          {slots.body}
        </main>

        <footer
          style={{
            alignItems: 'center',
            borderTop: showFooterBorder
              ? `1px solid ${tokens.colors.border}`
              : 'none',
            display: 'flex',
            minHeight: tokens.spacing.footerHeight,
            paddingBottom: tokens.spacing.pageY,
            paddingTop: tokens.spacing.itemGap,
          }}
        >
          {slots.footer}
        </footer>
      </div>
    </SlideShell>
  )
}
