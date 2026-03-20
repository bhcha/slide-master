import { TYPOGRAPHY_ROLE_DEFINITIONS } from './typography-definitions'

export const typography = Object.fromEntries(
  TYPOGRAPHY_ROLE_DEFINITIONS.map((definition) => [definition.role, definition.defaultToken])
) as Record<(typeof TYPOGRAPHY_ROLE_DEFINITIONS)[number]['role'], (typeof TYPOGRAPHY_ROLE_DEFINITIONS)[number]['defaultToken']>
