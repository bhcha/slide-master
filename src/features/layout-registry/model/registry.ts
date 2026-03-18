import type {
  BlankCanvasSlots,
  HeaderBodyFooterSlots,
  LayoutDefinition,
  TitleOnlySlots,
  TwoColumnSlots,
} from './types'

import { BlankCanvasLayout } from '../ui/BlankCanvas/BlankCanvasLayout'
import { HeaderBodyFooterLayout } from '../ui/HeaderBodyFooter/HeaderBodyFooterLayout'
import { TitleOnlyLayout } from '../ui/TitleOnly/TitleOnlyLayout'
import { TwoColumnLayout } from '../ui/TwoColumn/TwoColumnLayout'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const registry = new Map<string, LayoutDefinition<any>>()

export function registerLayout<TSlots>(layout: LayoutDefinition<TSlots>) {
  registry.set(layout.id, layout)
}

export function getLayout<TSlots>(id: string): LayoutDefinition<TSlots> | undefined {
  return registry.get(id) as LayoutDefinition<TSlots> | undefined
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAllLayouts(): LayoutDefinition<any>[] {
  return [...registry.values()]
}

// --- Register built-in layouts ---

registerLayout<HeaderBodyFooterSlots>({
  Component: HeaderBodyFooterLayout,
  features: { footer: true, header: true, narrationBar: true },
  id: 'header-body-footer',
  label: 'Header / Body / Footer',
})

registerLayout<TitleOnlySlots>({
  Component: TitleOnlyLayout,
  defaultTokenOverrides: {
    typography: { heading: { fontSize: 72 } },
  },
  features: { narrationBar: true },
  id: 'title-only',
  label: 'Title Only',
})

registerLayout<TwoColumnSlots>({
  Component: TwoColumnLayout,
  features: { footer: true, header: true, narrationBar: true },
  id: 'two-column',
  label: 'Two Column',
})

registerLayout<BlankCanvasSlots>({
  Component: BlankCanvasLayout,
  defaultTokenOverrides: {
    spacing: { pageX: 0, pageY: 0 },
  },
  features: { narrationBar: true },
  id: 'blank-canvas',
  label: 'Blank Canvas',
})
