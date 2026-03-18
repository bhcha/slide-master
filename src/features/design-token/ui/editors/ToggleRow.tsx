'use client'

import { editorTheme } from '../editor-theme'

type ToggleRowProps = {
  checked: boolean
  children?: React.ReactNode
  label: string
  onChange: (checked: boolean) => void
}

export function ToggleRow({
  checked,
  children,
  label,
  onChange,
}: ToggleRowProps) {
  return (
    <div style={{ display: 'grid', gap: checked ? 8 : 0 }}>
      <label
        style={{
          alignItems: 'center',
          cursor: 'pointer',
          display: 'flex',
          gap: 8,
          userSelect: 'none',
        }}
      >
        <div
          onClick={() => onChange(!checked)}
          style={{
            background: checked ? editorTheme.primary : editorTheme.border,
            borderRadius: 999,
            cursor: 'pointer',
            flexShrink: 0,
            height: 18,
            padding: 2,
            transition: 'background 0.15s',
            width: 32,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '50%',
              height: 14,
              transform: checked ? 'translateX(14px)' : 'translateX(0)',
              transition: 'transform 0.15s',
              width: 14,
            }}
          />
        </div>
        <span
          style={{
            color: checked
              ? editorTheme.textPrimary
              : editorTheme.textSecondary,
            fontSize: 11,
            fontWeight: 600,
          }}
        >
          {label}
        </span>
      </label>
      {checked && children}
    </div>
  )
}
