'use client'

import { editorTheme } from '../editor-theme'

type SelectInputProps = {
  label: string
  onChange: (value: string) => void
  options: ReadonlyArray<{ label: string; value: string }>
  value: string
}

export function SelectInput({
  label,
  onChange,
  options,
  value,
}: SelectInputProps) {
  return (
    <label
      style={{
        alignItems: 'center',
        display: 'grid',
        gap: 6,
        gridTemplateColumns: '1fr auto',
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
      <select
        onChange={(e) => onChange(e.target.value)}
        style={{
          background: editorTheme.background,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 6,
          color: editorTheme.textPrimary,
          fontSize: 11,
          padding: '4px 6px',
        }}
        value={value}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  )
}
