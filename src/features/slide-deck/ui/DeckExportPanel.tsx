import { useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import type { MasterConfig } from '@/features/slide-master/model/types'
import { exportDeckAsCss, exportDeckAsJson, exportDeckAsMarkdown } from '../model/export-deck'
import type { DeckConfig } from '../model/types'

type ExportMode = 'css' | 'guide' | 'json'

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
  const [mode, setMode] = useState<ExportMode>('json')
  const [copied, setCopied] = useState(false)

  const getContent = () => {
    if (mode === 'json') return JSON.stringify(exportDeckAsJson(deck, masterConfig), null, 2)
    if (mode === 'css') return exportDeckAsCss(masterConfig)
    return exportDeckAsMarkdown(deck, masterConfig)
  }

  const content = getContent()

  const handleCopy = async () => {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    if (mode === 'json') download(content, 'deck-export.json', 'application/json')
    else if (mode === 'css') download(content, 'slide-master.css', 'text/css')
    else download(content, 'deck-guide.md', 'text/markdown')
  }

  const modeStyle = (m: ExportMode) => ({
    background: mode === m ? editorTheme.primary : 'transparent',
    border: `1px solid ${mode === m ? editorTheme.primary : editorTheme.border}`,
    borderRadius: 4,
    color: mode === m ? '#fff' : editorTheme.textSecondary,
    cursor: 'pointer' as const,
    fontSize: 10,
    fontWeight: 600,
    padding: '4px 10px',
  })

  return (
    <div
      style={{
        background: 'rgba(0,0,0,0.6)',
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
        <div style={{ display: 'flex', gap: 4 }}>
          <button onClick={() => setMode('json')} style={modeStyle('json')} type="button">JSON</button>
          <button onClick={() => setMode('css')} style={modeStyle('css')} type="button">CSS</button>
          <button onClick={() => setMode('guide')} style={modeStyle('guide')} type="button">Guide (MD)</button>
        </div>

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
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            onClick={handleCopy}
            style={{
              background: copied ? '#2d8a4e' : editorTheme.surface,
              border: `1px solid ${editorTheme.border}`,
              borderRadius: 6,
              color: copied ? '#fff' : editorTheme.textPrimary,
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 600,
              padding: '6px 16px',
            }}
            type="button"
          >
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            onClick={handleDownload}
            style={{
              background: editorTheme.primary,
              border: 'none',
              borderRadius: 6,
              color: '#fff',
              cursor: 'pointer',
              fontSize: 11,
              fontWeight: 600,
              padding: '6px 16px',
            }}
            type="button"
          >
            Download
          </button>
        </div>
      </div>
    </div>
  )
}
