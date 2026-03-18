'use client'

import { editorTheme } from '../editor-theme'

type NumberInputProps = {
  label: string
  max?: number
  min?: number
  onChange: (value: number) => void
  step?: number
  suffix?: string
  value: number
}

export function NumberInput({
  label,
  max = 200,
  min = 0,
  onChange,
  step = 1,
  suffix = 'px',
  value,
}: NumberInputProps) {
  return (
    <label
      style={{
        alignItems: 'center',
        display: 'grid',
        gap: 6,
        gridTemplateColumns: '1fr 60px auto',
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
        max={max}
        min={min}
        onChange={(e) => onChange(Number(e.target.value))}
        step={step}
        style={{
          background: editorTheme.background,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 6,
          color: editorTheme.textPrimary,
          fontSize: 11,
          padding: '4px 6px',
          textAlign: 'right',
          width: '100%',
        }}
        type='number'
        value={value}
      />
      <span
        style={{
          color: editorTheme.textSecondary,
          fontSize: 10,
          width: 20,
        }}
      >
        {suffix}
      </span>
    </label>
  )
}
