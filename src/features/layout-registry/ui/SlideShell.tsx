import type { ReactNode } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import { FRAME_METRICS } from '@/features/slide-master/model/frame-metrics'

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
            top: FRAME_METRICS.previewNarrationTop,
          }}
        >
          {narrationBar}
        </div>
      )}
    </div>
  )
}
