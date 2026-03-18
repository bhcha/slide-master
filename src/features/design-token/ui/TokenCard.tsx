'use client'

import { type CSSProperties, type ReactNode, useState } from 'react'

import { editorTheme } from './editor-theme'

type TokenCardProps = {
  children: ReactNode
  collapsible?: boolean
  compact?: boolean
  defaultOpen?: boolean
  title: string
}

const baseStyle: CSSProperties = {
  background: editorTheme.background,
  border: `1px solid ${editorTheme.border}`,
  display: 'grid',
  gap: 10,
}

export function TokenCard({
  children,
  collapsible = false,
  compact = false,
  defaultOpen = true,
  title,
}: TokenCardProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section
      style={{
        ...baseStyle,
        borderRadius: compact ? 14 : 20,
        padding: compact ? '10px 14px' : 24,
      }}
    >
      <button
        onClick={collapsible ? () => setOpen((v) => !v) : undefined}
        style={{
          alignItems: 'center',
          background: 'none',
          border: 'none',
          cursor: collapsible ? 'pointer' : 'default',
          display: 'flex',
          fontSize: compact ? 13 : 28,
          fontWeight: 700,
          gap: 6,
          justifyContent: 'space-between',
          margin: 0,
          padding: 0,
          textAlign: 'left',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
        type='button'
      >
        {title}
        {collapsible && (
          <span
            style={{
              color: editorTheme.textSecondary,
              fontSize: 10,
              transition: 'transform 0.15s',
              transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
            }}
          >
            ▼
          </span>
        )}
      </button>
      {open && children}
    </section>
  )
}
