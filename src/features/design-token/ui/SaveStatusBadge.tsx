import { editorTheme } from './editor-theme'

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
      <span style={{ color: editorTheme.error, fontSize: 10 }}>
        Save failed
      </span>
    )
  }

  if (!showSaved) return null

  return (
    <span style={{ color: editorTheme.success, fontSize: 10 }}>
      {savedLabel}
    </span>
  )
}
