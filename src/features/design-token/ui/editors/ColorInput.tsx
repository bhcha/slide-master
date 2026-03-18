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
        display: 'flex',
        gap: 6,
      }}
    >
      <input
        onChange={(e) => onChange(e.target.value)}
        style={{
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 3,
          cursor: 'pointer',
          flexShrink: 0,
          height: 16,
          padding: 0,
          width: 16,
        }}
        type="color"
        value={value}
      />
      <span
        style={{
          color: editorTheme.textPrimary,
          flex: 1,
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
