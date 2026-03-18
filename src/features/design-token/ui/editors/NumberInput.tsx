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
        display: 'flex',
        gap: 4,
      }}
    >
      <span
        style={{
          color: editorTheme.labelColor,
          flex: 1,
          fontSize: 11,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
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
          background: editorTheme.inputBackground,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 4,
          color: editorTheme.textPrimary,
          fontSize: 11,
          height: 26,
          padding: '0 4px',
          textAlign: 'right',
          width: 54,
        }}
        type="number"
        value={value}
      />
      {suffix && (
        <span
          style={{
            color: editorTheme.textSecondary,
            fontSize: 10,
            width: 16,
          }}
        >
          {suffix}
        </span>
      )}
    </label>
  )
}
