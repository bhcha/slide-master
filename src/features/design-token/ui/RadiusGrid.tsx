import { radius } from '@/features/design-token/model'
import { editorTheme } from './editor-theme'

type RadiusGridProps = {
  compact?: boolean
}

export function RadiusGrid({ compact = false }: RadiusGridProps) {
  const entries = Object.entries(radius)

  return (
    <div
      style={{
        display: 'grid',
        gap: compact ? 6 : 12,
        gridTemplateColumns: compact
          ? 'repeat(3, minmax(0, 1fr))'
          : 'repeat(auto-fit, minmax(220px, 1fr))',
      }}
    >
      {entries.map(([name, value]) => (
        <div key={name} style={{ display: 'grid', gap: compact ? 6 : 8 }}>
          {!compact && <strong>{name}</strong>}
          <div
            style={{
              background: '#fff',
              border: `1px solid ${editorTheme.border}`,
              borderRadius: value,
              height: compact ? 24 : 56,
              width: compact ? 40 : 140,
            }}
          />
          {compact ? (
            <span
              style={{
                color: editorTheme.textSecondary,
                fontSize: 10,
                fontWeight: 700,
              }}
            >
              {name}
            </span>
          ) : (
            <code>{value}px</code>
          )}
        </div>
      ))}
    </div>
  )
}
