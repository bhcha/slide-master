'use client'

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
