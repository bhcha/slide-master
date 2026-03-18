import { editorTheme } from '../editor-theme'

type TextAreaProps = {
  label: string
  onChange: (value: string) => void
  placeholder?: string
  value: string
}

export function TextArea({
  label,
  onChange,
  placeholder,
  value,
}: TextAreaProps) {
  return (
    <label style={{ display: 'grid', gap: 4 }}>
      <span style={{ color: editorTheme.labelColor, fontSize: 11 }}>
        {label}
      </span>
      <textarea
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
        style={{
          background: editorTheme.inputBackground,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 4,
          color: editorTheme.textPrimary,
          fontFamily: 'inherit',
          fontSize: 11,
          padding: '6px',
          resize: 'vertical',
          width: '100%',
        }}
        value={value}
      />
    </label>
  )
}
