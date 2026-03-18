import type { CSSProperties, ReactNode } from 'react'

import type { LayoutRenderProps } from '@/features/layout-registry/model/types'
import type { HeaderBodyFooterSlots } from '@/features/layout-registry/model/types'

const stackStyle = (gap: number): CSSProperties => ({
  display: 'grid',
  gap,
})

type ExtendedSlots = HeaderBodyFooterSlots & {
  subtitleBar?: ReactNode
}

export function HeaderBodyFooterLayout({
  slots,
  tokens,
}: LayoutRenderProps<ExtendedSlots>) {
  return (
    <div
      style={{
        background: tokens.colors.background,
        border: `1px solid ${tokens.colors.panelBorder}`,
        borderRadius: tokens.radius.xl,
        color: tokens.colors.foreground,
        display: 'grid',
        gridTemplateRows: slots.subtitleBar
          ? `${tokens.spacing.headerHeight}px minmax(0, 1fr) ${tokens.spacing.footerHeight}px auto`
          : `${tokens.spacing.headerHeight}px minmax(0, 1fr) ${tokens.spacing.footerHeight}px`,
        height: '100%',
        minHeight: 720,
        overflow: 'hidden',
        paddingLeft: tokens.spacing.pageX,
        paddingRight: tokens.spacing.pageX,
      }}
    >
      <header
        style={{
          ...stackStyle(tokens.spacing.itemGap),
          alignContent: 'center',
          borderBottom: `1px solid ${tokens.colors.panelBorder}`,
          minHeight: 0,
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
          borderTop: `1px solid ${tokens.colors.panelBorder}`,
          display: 'flex',
          minHeight: 0,
          paddingBottom: tokens.spacing.pageY,
          paddingTop: tokens.spacing.itemGap,
        }}
      >
        {slots.footer}
      </footer>

      {slots.subtitleBar && (
        <div
          style={{
            paddingBottom: tokens.spacing.pageY,
            paddingTop: tokens.spacing.itemGap,
          }}
        >
          {slots.subtitleBar}
        </div>
      )}
    </div>
  )
}
