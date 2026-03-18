import { exportTokensAsCssVariables } from '@/features/design-token/model/export-tokens'
import { editorTheme } from './editor-theme'

type CssExportBlockProps = {
  compact?: boolean
}

export function CssExportBlock({ compact = false }: CssExportBlockProps) {
  const cssVariables = exportTokensAsCssVariables()

  return (
    <pre
      style={{
        background: editorTheme.codeBackground,
        borderRadius: compact ? 12 : 16,
        color: editorTheme.codeForeground,
        fontFamily: 'JetBrains Mono, monospace',
        fontSize: compact ? 10 : 14,
        margin: 0,
        overflowX: 'auto',
        padding: compact ? 12 : 24,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      }}
    >
      <code>{cssVariables}</code>
    </pre>
  )
}
