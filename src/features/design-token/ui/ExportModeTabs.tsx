import { editorTheme } from './editor-theme'

type ExportModeTabsProps<TMode extends string> = {
  mode: TMode
  modes: Array<{ id: TMode; label: string }>
  onChange: (mode: TMode) => void
}

export function ExportModeTabs<TMode extends string>({
  mode,
  modes,
  onChange,
}: ExportModeTabsProps<TMode>) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      {modes.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          style={{
            background: mode === id ? editorTheme.primary : 'transparent',
            border: `1px solid ${mode === id ? editorTheme.primary : editorTheme.border}`,
            borderRadius: 4,
            color: mode === id ? '#fff' : editorTheme.textSecondary,
            cursor: 'pointer',
            fontSize: 10,
            fontWeight: 600,
            padding: '4px 10px',
          }}
          type="button"
        >
          {label}
        </button>
      ))}
    </div>
  )
}
