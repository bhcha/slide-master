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
    <div style={{ display: 'grid', gap: checked && children ? 6 : 0 }}>
      <label
        style={{
          alignItems: 'center',
          cursor: 'pointer',
          display: 'flex',
          gap: 6,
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
            height: 14,
            padding: 2,
            transition: 'background 0.15s',
            width: 26,
          }}
        >
          <div
            style={{
              background: '#fff',
              borderRadius: '50%',
              height: 10,
              transform: checked ? 'translateX(12px)' : 'translateX(0)',
              transition: 'transform 0.15s',
              width: 10,
            }}
          />
        </div>
        <span
          style={{
            color: checked
              ? editorTheme.textPrimary
              : editorTheme.textSecondary,
            fontSize: 11,
          }}
        >
          {label}
        </span>
      </label>
      {checked && children && (
        <div style={{ display: 'grid', gap: 4, paddingLeft: 32 }}>
          {children}
        </div>
      )}
    </div>
  )
}
