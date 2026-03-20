import { useState } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import {
  exportMasterStylesheet,
  exportSlideStylesheet,
  exportTokensAsCssVariables,
} from '@/features/design-token/model/export-tokens'
import type { FrameConfig, MasterConfig } from '@/features/slide-master/model/types'
import { editorTheme } from './editor-theme'
import { ExportActionBar } from './ExportActionBar'
import { ExportModeTabs } from './ExportModeTabs'
import { UI_TIMING } from './ui-constants'

type ExportMode = 'full' | 'master' | 'variables'

type CssExportBlockProps = {
  compact?: boolean
  frame?: FrameConfig
  masterConfig?: MasterConfig
  tokens?: SlideTokens
}

export function CssExportBlock({ compact = false, frame, masterConfig, tokens }: CssExportBlockProps) {
  const [mode, setMode] = useState<ExportMode>(masterConfig ? 'master' : 'full')
  const [copied, setCopied] = useState(false)

  const getContent = () => {
    if (mode === 'master' && masterConfig) {
      return exportMasterStylesheet(masterConfig, { includeUtilities: true })
    }
    if (mode === 'variables') {
      return exportTokensAsCssVariables(tokens)
    }
    return exportSlideStylesheet({ frame, includeUtilities: true, tokens })
  }

  const content = getContent()
  const layoutCount = masterConfig ? Object.keys(masterConfig.layouts).length : 0
  const overrideCount = masterConfig
    ? Object.values(masterConfig.layouts).filter(
      (layout) => layout.frameOverrides || layout.tokenOverrides
    ).length
    : 0
  const summaryLabel = mode === 'master'
    ? `All layouts export. ${layoutCount} layout configs, ${overrideCount} active overrides.`
    : mode === 'variables'
      ? 'Variables only export.'
      : 'Current resolved stylesheet export.'

  const handleDownload = () => {
    const filename = mode === 'variables' ? 'slide-variables.css' : 'slide-master.css'
    const blob = new Blob([content], { type: 'text/css' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), UI_TIMING.COPY_FEEDBACK_MS)
  }

  const modes: Array<[ExportMode, string]> = masterConfig
    ? [['master', 'All Layouts'], ['full', 'Current'], ['variables', 'Variables']]
    : [['full', 'Full'], ['variables', 'Variables']]

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div
        style={{
          alignItems: 'center',
          display: 'flex',
          gap: 6,
          justifyContent: 'space-between',
        }}
      >
        <ExportModeTabs
          mode={mode}
          modes={modes.map(([id, label]) => ({ id, label }))}
          onChange={setMode}
        />

        <ExportActionBar copied={copied} onCopy={handleCopy} onDownload={handleDownload} />
      </div>
      <div
        style={{
          background: editorTheme.surface,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 4,
          color: editorTheme.textSecondary,
          fontSize: 10,
          padding: '6px 8px',
        }}
      >
        {summaryLabel}
      </div>
      <pre
        style={{
          background: editorTheme.codeBackground,
          borderRadius: 4,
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
        <code>{content}</code>
      </pre>
    </div>
  )
}
