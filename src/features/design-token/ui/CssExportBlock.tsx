import { useState } from 'react'

import type { SlideTokens } from '@/features/design-token/model'
import {
  exportMasterStylesheet,
  exportSlideStylesheet,
  exportTokensAsCssVariables,
} from '@/features/design-token/model/export-tokens'
import type { FrameConfig, MasterConfig } from '@/features/slide-master/model/types'
import { editorTheme } from './editor-theme'

function CopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <rect height="13" rx="2" ry="2" width="13" x="9" y="9" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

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
      return exportMasterStylesheet(masterConfig)
    }
    if (mode === 'variables') {
      return exportTokensAsCssVariables(tokens)
    }
    return exportSlideStylesheet({ frame, tokens })
  }

  const content = getContent()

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
    setTimeout(() => setCopied(false), 2000)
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
        <div style={{ display: 'flex', gap: 4 }}>
          {modes.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMode(id)}
              style={{
                background: mode === id ? editorTheme.primary : 'transparent',
                border: `1px solid ${mode === id ? editorTheme.primary : editorTheme.border}`,
                borderRadius: 4,
                color: mode === id ? '#fff' : editorTheme.textSecondary,
                cursor: 'pointer',
                fontSize: 10,
                fontWeight: 600,
                padding: '3px 8px',
              }}
              type="button"
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          <button
            onClick={handleCopy}
            style={{
              alignItems: 'center',
              background: copied ? editorTheme.primary : editorTheme.background,
              border: `1px solid ${copied ? editorTheme.primary : editorTheme.border}`,
              borderRadius: 4,
              color: copied ? '#fff' : editorTheme.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              gap: 4,
              padding: '4px 10px',
            }}
            type="button"
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            <span style={{ fontSize: 11, fontWeight: 600 }}>
              {copied ? 'Copied!' : 'Copy'}
            </span>
          </button>
          <button
            onClick={handleDownload}
            style={{
              alignItems: 'center',
              background: editorTheme.primary,
              border: 'none',
              borderRadius: 4,
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              fontSize: 11,
              fontWeight: 600,
              padding: '4px 10px',
            }}
            type="button"
          >
            Download
          </button>
        </div>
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
