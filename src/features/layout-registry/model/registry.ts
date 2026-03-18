import type { HeaderBodyFooterSlots, LayoutDefinition } from './types'

import { HeaderBodyFooterLayout } from '../ui/HeaderBodyFooter/HeaderBodyFooterLayout'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const registry = new Map<string, LayoutDefinition<any>>()

export function registerLayout<TSlots>(layout: LayoutDefinition<TSlots>) {
  registry.set(layout.id, layout)
}

export function getLayout<TSlots>(id: string): LayoutDefinition<TSlots> | undefined {
  return registry.get(id) as LayoutDefinition<TSlots> | undefined
}

// Register built-in layouts
registerLayout<HeaderBodyFooterSlots>({
  Component: HeaderBodyFooterLayout,
  id: 'header-body-footer',
})

/**
 * @deprecated Use getLayout() for type-safe lookup. Kept for backward compatibility.
 */
export const layoutRegistry: Record<
  'header-body-footer',
  LayoutDefinition<HeaderBodyFooterSlots>
> = {
  'header-body-footer': {
    Component: HeaderBodyFooterLayout,
    id: 'header-body-footer',
  },
}
