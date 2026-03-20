import type { SlotFieldDef, SlotFieldGroup } from './types'

export function getSlotFieldGroup(field: SlotFieldDef): SlotFieldGroup {
  if (field.group) return field.group
  return field.type === 'prompt' ? 'prompt' : 'content'
}
