import { editorTheme } from '../editor-theme'

type SegmentButtonProps = {
  label?: string
  onChange: (value: string) => void
  options: ReadonlyArray<{ label: string; value: string }>
  value: string
}

export function SegmentButton({
  label,
  onChange,
  options,
  value,
}: SegmentButtonProps) {
  return (
    <div
      style={{
        alignItems: 'center',
        display: 'flex',
        gap: 6,
        justifyContent: 'space-between',
      }}
    >
      {label && (
        <span style={{ color: editorTheme.labelColor, fontSize: 11 }}>
          {label}
        </span>
      )}
      <div
        style={{
          background: editorTheme.background,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 4,
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              background:
                value === opt.value ? editorTheme.primary : 'transparent',
              border: 'none',
              color:
                value === opt.value ? '#fff' : editorTheme.textSecondary,
              cursor: 'pointer',
              fontSize: 10,
              fontWeight: 600,
              padding: '4px 8px',
            }}
            type="button"
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  )
}
