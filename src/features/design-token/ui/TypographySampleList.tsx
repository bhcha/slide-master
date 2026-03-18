import type { TextStyleToken } from '@/features/design-token/model'
import { typography } from '@/features/design-token/model'
import { editorTheme } from './editor-theme'

type TypographySampleListProps = {
  compact?: boolean
}

const textTokens: ReadonlyArray<readonly [string, TextStyleToken]> = [
  ['h1', typography.headings.h1],
  ['h2', typography.headings.h2],
  ['body.lg', typography.body.lg],
  ['body.md', typography.body.md],
  ['caption', typography.caption],
  ['code', typography.code],
]

export function TypographySampleList({
  compact = false,
}: TypographySampleListProps) {
  return (
    <div style={{ display: 'grid', gap: compact ? 6 : 16 }}>
      {textTokens.map(([name, token]) => (
        <div
          key={name}
          style={{
            alignItems: compact ? 'baseline' : undefined,
            borderBottom: `1px solid ${editorTheme.surface}`,
            display: 'grid',
            gap: compact ? 4 : 8,
            gridTemplateColumns: compact
              ? '64px minmax(0, 1fr)'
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
            {compact ? name : <strong>{name}</strong>}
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
      ))}
    </div>
  )
}
