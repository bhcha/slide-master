import { useState } from 'react'

import { ExportActionBar } from '@/features/design-token/ui/ExportActionBar'
import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { UI_TIMING } from '@/features/design-token/ui/ui-constants'
import { ExportModeTabs } from '@/features/design-token/ui/ExportModeTabs'
import type { MasterConfig } from '@/features/slide-master/model/types'
import { getDeckIssues } from '../model/deck-validation'
import {
  exportDeckBundle,
  exportIntegratedBundle,
  exportMasterBundle,
} from '../model/export-deck'
import type { DeckConfig } from '../model/types'

type ExportScope = 'deck-only' | 'integrated' | 'master-only'

type DeckExportPanelProps = {
  deck: DeckConfig
  masterConfig: MasterConfig
  onClose: () => void
}

function download(content: string, filename: string, type: string) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function DeckExportPanel({ deck, masterConfig, onClose }: DeckExportPanelProps) {
  const [scope, setScope] = useState<ExportScope>('integrated')
  const [copied, setCopied] = useState(false)
  const issues = getDeckIssues(deck)

  const getContent = () => {
    if (scope === 'master-only') {
      return JSON.stringify(exportMasterBundle(masterConfig), null, 2)
    }
    if (scope === 'deck-only') {
      return JSON.stringify(exportDeckBundle(deck, masterConfig), null, 2)
    }
    return JSON.stringify(exportIntegratedBundle(deck, masterConfig), null, 2)
  }

  const content = getContent()
  const summaryLabel = scope === 'integrated'
    ? 'Integrated package: master config + CSS + sanitized deck slides + guide.'
    : scope === 'master-only'
      ? 'Master-only package: master config + CSS.'
      : 'Deck-only package: sanitized slides + validation issues.'

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), UI_TIMING.COPY_FEEDBACK_MS)
  }

  const handleDownload = () => {
    const filename = scope === 'integrated'
      ? 'slide-package.json'
      : scope === 'master-only'
        ? 'slide-master-package.json'
        : 'slide-deck-package.json'
    download(content, filename, 'application/json')
  }

  return (
    <div
      style={{
        background: editorTheme.modalOverlay,
        display: 'grid',
        height: '100%',
        left: 0,
        placeItems: 'center',
        position: 'absolute',
        top: 0,
        width: '100%',
        zIndex: 100,
      }}
    >
      <div
        style={{
          background: editorTheme.background,
          border: `1px solid ${editorTheme.border}`,
          borderRadius: 12,
          display: 'grid',
          gap: 12,
          gridTemplateRows: 'auto auto minmax(0, 1fr) auto',
          height: '80%',
          maxHeight: 600,
          maxWidth: 700,
          padding: 16,
          width: '90%',
        }}
      >
        {/* Header */}
        <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: editorTheme.textPrimary, fontSize: 14, fontWeight: 700 }}>Export Deck</span>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: editorTheme.textSecondary, cursor: 'pointer', fontSize: 18 }} type="button">x</button>
        </div>

        {/* Mode tabs */}
        <ExportModeTabs
          mode={scope}
          modes={[
            { id: 'integrated', label: 'Integrated' },
            { id: 'master-only', label: 'Master Only' },
            { id: 'deck-only', label: 'Deck Only' },
          ]}
          onChange={setScope}
        />

        <div
          style={{
            background: editorTheme.surface,
            border: `1px solid ${editorTheme.border}`,
            borderRadius: 6,
            color: editorTheme.textSecondary,
            fontSize: 10,
            padding: 10,
          }}
        >
          {summaryLabel}
        </div>

        {issues.length > 0 && (
          <div
            style={{
              background: editorTheme.warningSurface,
              border: `1px solid ${editorTheme.warning}66`,
              borderRadius: 6,
              color: editorTheme.warning,
              display: 'grid',
              fontSize: 10,
              gap: 4,
              padding: 10,
            }}
          >
            <span style={{ fontWeight: 700 }}>Validation Notes</span>
            {issues.map((issue) => (
              <span key={`${issue.slideId}-${issue.message}`}>
                {issue.slideId}: {issue.message}
              </span>
            ))}
          </div>
        )}

        {/* Content */}
        <pre
          style={{
            background: editorTheme.codeBackground,
            borderRadius: 6,
            color: editorTheme.codeForeground,
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: 10,
            margin: 0,
            overflow: 'auto',
            padding: 12,
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}
        >
          {content}
        </pre>

        {/* Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <ExportActionBar copied={copied} onCopy={handleCopy} onDownload={handleDownload} />
        </div>
      </div>
    </div>
  )
}
