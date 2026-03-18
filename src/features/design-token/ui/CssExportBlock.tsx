'use client'

import { useState } from 'react'

import { exportTokensAsCssVariables } from '@/features/design-token/model/export-tokens'
import { editorTheme } from './editor-theme'

function CopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      fill='none'
      height={size}
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      viewBox='0 0 24 24'
      width={size}
    >
      <rect height='13' rx='2' ry='2' width='13' x='9' y='9' />
      <path d='M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' />
    </svg>
  )
}

function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      fill='none'
      height={size}
      stroke='currentColor'
      strokeLinecap='round'
      strokeLinejoin='round'
      strokeWidth={2}
      viewBox='0 0 24 24'
      width={size}
    >
      <polyline points='20 6 9 17 4 12' />
    </svg>
  )
}

type CssExportBlockProps = {
  compact?: boolean
}

export function CssExportBlock({ compact = false }: CssExportBlockProps) {
  const cssVariables = exportTokensAsCssVariables()
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(cssVariables)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          onClick={handleCopy}
          style={{
            alignItems: 'center',
            background: copied ? editorTheme.accent : editorTheme.background,
            border: `1px solid ${copied ? editorTheme.accent : editorTheme.border}`,
            borderRadius: 8,
            color: copied ? '#fff' : editorTheme.textSecondary,
            cursor: 'pointer',
            display: 'flex',
            gap: 4,
            padding: '4px 10px',
          }}
          type='button'
        >
          {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span style={{ fontSize: 11, fontWeight: 600 }}>
            {copied ? 'Copied!' : 'Copy'}
          </span>
        </button>
      </div>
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
    </div>
  )
}
