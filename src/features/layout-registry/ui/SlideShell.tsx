import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'

type SlideShellProps = {
  children: ReactNode
  narrationBar?: ReactNode
  tokens: SlideTokens
}

export function SlideShell({ children, narrationBar, tokens }: SlideShellProps) {
  return (
    <div
      style={{
        background: tokens.colors.background,
        border: `1px solid ${tokens.colors.border}`,
        borderRadius: tokens.radius.xl,
        color: tokens.colors.text,
        height: '100%',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {children}

      {narrationBar && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            left: tokens.spacing.pageX,
            position: 'absolute',
            right: tokens.spacing.pageX,
            top: '85%',
          }}
        >
          {narrationBar}
        </div>
      )}
    </div>
  )
}
