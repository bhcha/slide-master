import type { LayoutDefinition } from './types'
import { builtInLayouts } from './layout-definitions'

const registry = new Map<string, LayoutDefinition<unknown>>(
  builtInLayouts.map((layout) => [layout.id, layout])
)

export function registerLayout<TSlots>(layout: LayoutDefinition<TSlots>) {
  registry.set(layout.id, layout as LayoutDefinition<unknown>)
}

export function getLayout<TSlots>(id: string): LayoutDefinition<TSlots> | undefined {
  return registry.get(id) as LayoutDefinition<TSlots> | undefined
}

export function getAllLayouts(): LayoutDefinition<unknown>[] {
  return [...registry.values()]
}
