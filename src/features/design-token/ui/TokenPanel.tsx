'use client'

import { useState } from 'react'

import { editorTheme } from './editor-theme'
import { CssExportBlock } from './CssExportBlock'
import { TokenPreview } from './TokenPreview'

function ExportIcon({ size = 16 }: { size?: number }) {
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
      <path d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4' />
      <polyline points='17 8 12 3 7 8' />
      <line x1='12' x2='12' y1='3' y2='15' />
    </svg>
  )
}

export function TokenPanel() {
  const [showExport, setShowExport] = useState(false)

  return (
    <aside
      style={{
        background: editorTheme.surface,
        border: `1px solid ${editorTheme.border}`,
        borderRadius: 24,
        display: 'grid',
        gap: 10,
        gridTemplateRows: 'auto minmax(0, 1fr)',
        minHeight: 0,
        overflow: 'hidden',
        padding: 14,
      }}
    >
      <div
        style={{
          borderBottom: `1px solid ${editorTheme.border}`,
          display: 'grid',
          gap: 8,
          paddingBottom: 12,
        }}
      >
        <div
          style={{
            alignItems: 'center',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <p
            style={{
              color: editorTheme.textSecondary,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: '0.08em',
              margin: 0,
              textTransform: 'uppercase',
            }}
          >
            Token Panel
          </p>
          <button
            onClick={() => setShowExport((v) => !v)}
            style={{
              alignItems: 'center',
              background: showExport
                ? editorTheme.primary
                : 'transparent',
              border: `1px solid ${showExport ? editorTheme.primary : editorTheme.border}`,
              borderRadius: 8,
              color: showExport ? '#fff' : editorTheme.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              gap: 4,
              padding: '4px 8px',
            }}
            title='Export CSS Variables'
            type='button'
          >
            <ExportIcon size={14} />
            <span style={{ fontSize: 11, fontWeight: 600 }}>Export</span>
          </button>
        </div>
      </div>

      <div
        style={{
          minHeight: 0,
          overflowY: 'auto',
        }}
      >
        {showExport ? (
          <CssExportBlock compact />
        ) : (
          <TokenPreview compact />
        )}
      </div>
    </aside>
  )
}
