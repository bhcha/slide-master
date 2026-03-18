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
        alignItems: 'center',
        display: 'flex',
        gap: 6,
      }}
    >
      <span
        style={{
          color: editorTheme.labelColor,
          flexShrink: 0,
          fontSize: 11,
        }}
      >
        {label}
      </span>
      <input
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{
          background: editorTheme.inputBackground,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 4,
          color: editorTheme.textPrimary,
          flex: 1,
          fontSize: 11,
          height: 26,
          padding: '0 6px',
        }}
        type="text"
        value={value}
      />
    </label>
  )
}
