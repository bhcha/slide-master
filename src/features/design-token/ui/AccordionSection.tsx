import { type ReactNode, useState } from 'react'

import { editorTheme } from './editor-theme'

type AccordionSectionProps = {
  children: ReactNode
  defaultOpen?: boolean
  title: string
}

export function AccordionSection({
  children,
  defaultOpen = true,
  title,
}: AccordionSectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <section>
      <button
        onClick={() => setOpen((v) => !v)}
        style={{
          alignItems: 'center',
          background: 'none',
          border: 'none',
          borderBottom: `1px solid ${editorTheme.border}`,
          color: editorTheme.textSecondary,
          cursor: 'pointer',
          display: 'flex',
          fontSize: 11,
          fontWeight: 600,
          justifyContent: 'space-between',
          letterSpacing: '0.05em',
          padding: '8px 0',
          textTransform: 'uppercase',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          width: '100%',
        }}
        type="button"
      >
        {title}
        <span
          style={{
            fontSize: 8,
            transform: open ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 0.15s',
          }}
        >
          ▼
        </span>
      </button>
      {open && (
        <div style={{ display: 'grid', gap: 6, padding: '8px 0' }}>
          {children}
        </div>
      )}
    </section>
  )
}
