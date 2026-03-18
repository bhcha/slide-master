'use client'

import { editorTheme } from '../editor-theme'

type ColorInputProps = {
  label: string
  onChange: (value: string) => void
  value: string
}

export function ColorInput({ label, onChange, value }: ColorInputProps) {
  return (
    <label
      style={{
        alignItems: 'center',
        display: 'grid',
        gap: 6,
        gridTemplateColumns: '28px 1fr auto',
      }}
    >
      <input
        onChange={(e) => onChange(e.target.value)}
        style={{
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 4,
          cursor: 'pointer',
          height: 20,
          padding: 0,
          width: 20,
        }}
        type='color'
        value={value}
      />
      <span
        style={{
          color: editorTheme.textPrimary,
          fontSize: 11,
        }}
      >
        {label}
      </span>
      <span
        style={{
          color: editorTheme.textSecondary,
          fontFamily: 'monospace',
          fontSize: 10,
        }}
      >
        {value}
      </span>
    </label>
  )
}
