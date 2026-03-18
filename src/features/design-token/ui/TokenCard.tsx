import type { CSSProperties, ReactNode } from 'react'

import { editorTheme } from './editor-theme'

type TokenCardProps = {
  children: ReactNode
  compact?: boolean
  title: string
}

const baseStyle: CSSProperties = {
  background: editorTheme.background,
  border: `1px solid ${editorTheme.border}`,
  display: 'grid',
  gap: 10,
}

export function TokenCard({ children, compact = false, title }: TokenCardProps) {
  return (
    <section
      style={{
        ...baseStyle,
        borderRadius: compact ? 18 : 20,
        padding: compact ? 16 : 24,
      }}
    >
      <strong style={{ fontSize: compact ? 16 : 28, marginTop: 0 }}>
        {title}
      </strong>
      {children}
    </section>
  )
}
