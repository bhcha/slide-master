type SaveStatusBadgeProps = {
  error?: string | null
  savedLabel?: string
  showSaved?: boolean
}

export function SaveStatusBadge({
  error,
  savedLabel = 'Saved',
  showSaved = false,
}: SaveStatusBadgeProps) {
  if (error) {
    return (
      <span style={{ color: '#d26a6a', fontSize: 10 }}>
        Save failed
      </span>
    )
  }

  if (!showSaved) return null

  return (
    <span style={{ color: '#2d8a4e', fontSize: 10 }}>
      {savedLabel}
    </span>
  )
}
