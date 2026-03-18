'use client'

import { useState } from 'react'

import { exportTokensAsCssVariables } from '@/features/design-token/model/export-tokens'
import { editorTheme } from './editor-theme'
import { ColorSwatchGrid } from './ColorSwatchGrid'
import { CssExportBlock } from './CssExportBlock'
import { RadiusGrid } from './RadiusGrid'
import { SpacingGrid } from './SpacingGrid'
import { TokenCard } from './TokenCard'
import { TypographySampleList } from './TypographySampleList'

type TokenPreviewProps = {
  compact?: boolean
}

export function TokenPreview({ compact = false }: TokenPreviewProps) {
  const [showExport, setShowExport] = useState(false)

  if (compact) {
    return (
      <div style={{ display: 'grid', gap: 10 }}>
        <TokenCard collapsible compact title='Colors'>
          <ColorSwatchGrid compact />
        </TokenCard>
        <TokenCard collapsible compact title='Typography'>
          <TypographySampleList compact />
        </TokenCard>
        <TokenCard collapsible compact title='Spacing'>
          <SpacingGrid compact />
        </TokenCard>
        <TokenCard collapsible compact title='Radius'>
          <RadiusGrid compact />
        </TokenCard>

        <button
          onClick={() => setShowExport((v) => !v)}
          style={{
            background: showExport
              ? editorTheme.accent
              : editorTheme.background,
            border: `1px solid ${showExport ? editorTheme.accent : editorTheme.border}`,
            borderRadius: 10,
            color: showExport ? '#fff' : editorTheme.textPrimary,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 700,
            padding: '8px 14px',
          }}
          type='button'
        >
          {showExport ? 'Close Export' : 'Export CSS Variables'}
        </button>

        {showExport && (
          <CssExportBlock compact />
        )}
      </div>
    )
  }

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <TokenCard title='Colors'>
        <ColorSwatchGrid />
      </TokenCard>
      <TokenCard title='Typography'>
        <TypographySampleList />
      </TokenCard>
      <TokenCard title='Spacing and Radius'>
        <SpacingGrid />
        <RadiusGrid />
      </TokenCard>
      <TokenCard title='CSS Variable Export'>
        <CssExportBlock />
      </TokenCard>
    </div>
  )
}
