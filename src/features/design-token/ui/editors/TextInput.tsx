'use client'

import { editorTheme } from '../editor-theme'

type TextInputProps = {
  label: string
  onChange: (value: string) => void
  placeholder?: string
  value: string
}

export function TextInput({
  label,
  onChange,
  placeholder,
  value,
}: TextInputProps) {
  return (
    <label
      style={{
        display: 'grid',
        gap: 4,
      }}
    >
      <span
        style={{
          color: editorTheme.textPrimary,
          fontSize: 11,
        }}
      >
        {label}
      </span>
      <input
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          background: editorTheme.background,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 6,
          color: editorTheme.textPrimary,
          fontSize: 11,
          padding: '6px 8px',
          width: '100%',
        }}
        type='text'
        value={value}
      />
    </label>
  )
}
