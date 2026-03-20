import { TYPOGRAPHY_ROLE_DEFINITIONS, typography } from '@/features/design-token/model'
import { editorTheme } from './editor-theme'

type TypographySampleListProps = {
  compact?: boolean
}

export function TypographySampleList({
  compact = false,
}: TypographySampleListProps) {
  return (
    <div style={{ display: 'grid', gap: compact ? 6 : 16 }}>
      {TYPOGRAPHY_ROLE_DEFINITIONS.map(({ label, role }) => {
        const token = typography[role]
        return (
        <div
          key={role}
          style={{
            alignItems: compact ? 'baseline' : undefined,
            borderBottom: `1px solid ${editorTheme.surface}`,
            display: 'grid',
            gap: compact ? 4 : 8,
            gridTemplateColumns: compact
              ? '80px minmax(0, 1fr)'
              : undefined,
            paddingBottom: compact ? 6 : 16,
          }}
        >
          <div
            style={{
              color: editorTheme.textSecondary,
              fontSize: compact ? 11 : undefined,
              fontWeight: 700,
            }}
          >
            {compact ? role : <strong>{label}</strong>}
          </div>
          <div
            style={{
              fontFamily: token.fontFamily,
              fontSize: compact
                ? Math.min(token.fontSize, 18)
                : token.fontSize,
              fontWeight: token.fontWeight,
              letterSpacing: token.letterSpacing,
              lineHeight: token.lineHeight,
              overflow: compact ? 'hidden' : undefined,
              textOverflow: compact ? 'ellipsis' : undefined,
              whiteSpace: compact ? 'nowrap' : undefined,
            }}
          >
            {compact ? 'Aa Sample' : 'Slide master typography sample'}
          </div>
        </div>
        )
      })}
    </div>
  )
}
