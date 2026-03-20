export const INPUT_CONSTRAINTS = {
  fontSize: { max: 120, min: 8, step: 1 },
  fontWeight: { max: 900, min: 100, step: 100 },
  lineHeight: { max: 3, min: 0.8, step: 0.05 },
  radius: { max: 60, min: 0, step: 1 },
  spacing: { max: 300, min: 0, step: 1 },
} as const
