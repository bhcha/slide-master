import { colors } from '@/features/design-token/model'
import { editorTheme } from './editor-theme'

type ColorSwatchGridProps = {
  compact?: boolean
}

export function ColorSwatchGrid({ compact = false }: ColorSwatchGridProps) {
  const entries = Object.entries(colors)

  if (compact) {
    return (
      <div
        style={{
          display: 'grid',
          gap: 8,
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
        }}
      >
        {entries.map(([name, value]) => (
          <div
            key={name}
            style={{
              display: 'grid',
              gap: 6,
              justifyItems: 'start',
            }}
          >
            <div
              style={{
                background: value,
                border: `1px solid ${editorTheme.border}`,
                borderRadius: 4,
                height: 14,
                width: 14,
              }}
            />
            <div
              style={{
                color: editorTheme.textPrimary,
                fontSize: 10,
                lineHeight: 1.2,
                wordBreak: 'break-word',
              }}
            >
              {name}
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div
      style={{
        display: 'grid',
        gap: 12,
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
      }}
    >
      {entries.map(([name, value]) => (
        <div key={name} style={{ display: 'grid', gap: 8 }}>
          <div
            style={{
              background: value,
              border: `1px solid ${editorTheme.border}`,
              borderRadius: 12,
              height: 72,
            }}
          />
          <strong>{name}</strong>
          <code>{value}</code>
        </div>
      ))}
    </div>
  )
}
