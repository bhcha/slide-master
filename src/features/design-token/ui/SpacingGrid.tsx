import { spacing } from '@/features/design-token/model'
import { editorTheme } from './editor-theme'

type SpacingGridProps = {
  compact?: boolean
}

export function SpacingGrid({ compact = false }: SpacingGridProps) {
  const entries = Object.entries(spacing)

  if (compact) {
    return (
      <div
        style={{
          display: 'grid',
          gap: 6,
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        }}
      >
        {entries.map(([name, value]) => (
          <div
            key={name}
            style={{
              background: editorTheme.surface,
              borderRadius: 12,
              display: 'grid',
              gap: 2,
              padding: 8,
            }}
          >
            <span
              style={{
                color: editorTheme.textSecondary,
                fontSize: 10,
                fontWeight: 700,
                wordBreak: 'break-word',
              }}
            >
              {name}
            </span>
            <code style={{ fontSize: 12 }}>{value}px</code>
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
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
      }}
    >
      {entries.map(([name, value]) => (
        <div key={name} style={{ display: 'grid', gap: 8 }}>
          <strong>{name}</strong>
          <div
            style={{
              alignItems: 'center',
              display: 'flex',
              gap: 12,
            }}
          >
            <div
              style={{
                background: editorTheme.primary,
                borderRadius: 999,
                height: 12,
                width: `${Math.min(Math.max(value, 12), 240)}px`,
              }}
            />
            <code>{value}px</code>
          </div>
        </div>
      ))}
    </div>
  )
}
