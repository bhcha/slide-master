'use client'

import { useState } from 'react'

import { editorTheme } from './editor-theme'
import { ColorSwatchGrid } from './ColorSwatchGrid'
import { CssExportBlock } from './CssExportBlock'
import { RadiusGrid } from './RadiusGrid'
import { SpacingGrid } from './SpacingGrid'
import { TokenCard } from './TokenCard'
import { TypographySampleList } from './TypographySampleList'

type TabId = 'colors' | 'export' | 'radius' | 'spacing' | 'type'

type TokenPreviewProps = {
  compact?: boolean
}

const tabs: ReadonlyArray<readonly [TabId, string]> = [
  ['colors', 'Colors'],
  ['type', 'Type'],
  ['spacing', 'Spacing'],
  ['radius', 'Radius'],
  ['export', 'Export'],
]

export function TokenPreview({ compact = false }: TokenPreviewProps) {
  const [activeTab, setActiveTab] = useState<TabId>('colors')

  if (compact) {
    return (
      <div style={{ display: 'grid', gap: 14 }}>
        <div
          style={{
            display: 'grid',
            gap: 8,
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          }}
        >
          {tabs.map(([id, label]) => {
            const selected = activeTab === id

            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                style={{
                  background: selected
                    ? editorTheme.accent
                    : editorTheme.background,
                  border: `1px solid ${selected ? editorTheme.accent : editorTheme.border}`,
                  borderRadius: 999,
                  color: selected ? '#fff' : editorTheme.textPrimary,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 700,
                  padding: '8px 10px',
                }}
                type='button'
              >
                {label}
              </button>
            )
          })}
        </div>

        {activeTab === 'colors' && (
          <TokenCard compact title='Colors'>
            <ColorSwatchGrid compact />
          </TokenCard>
        )}
        {activeTab === 'type' && (
          <TokenCard compact title='Typography'>
            <TypographySampleList compact />
          </TokenCard>
        )}
        {activeTab === 'spacing' && (
          <TokenCard compact title='Spacing'>
            <SpacingGrid compact />
          </TokenCard>
        )}
        {activeTab === 'radius' && (
          <TokenCard compact title='Radius'>
            <RadiusGrid compact />
          </TokenCard>
        )}
        {activeTab === 'export' && (
          <TokenCard compact title='CSS Export'>
            <CssExportBlock compact />
          </TokenCard>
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
