import { editorTheme } from './editor-theme'

function CopyIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <rect height="13" rx="2" ry="2" width="13" x="9" y="9" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

type ExportActionBarProps = {
  copied: boolean
  onCopy: () => void
  onDownload: () => void
}

export function ExportActionBar({
  copied,
  onCopy,
  onDownload,
}: ExportActionBarProps) {
  return (
    <div style={{ display: 'flex', gap: 4 }}>
      <button
        onClick={onCopy}
        style={{
          alignItems: 'center',
          background: copied ? editorTheme.primary : editorTheme.background,
          border: `1px solid ${copied ? editorTheme.primary : editorTheme.border}`,
          borderRadius: 4,
          color: copied ? '#fff' : editorTheme.textSecondary,
          cursor: 'pointer',
          display: 'flex',
          gap: 4,
          padding: '4px 10px',
        }}
        type="button"
      >
        {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
        <span style={{ fontSize: 11, fontWeight: 600 }}>
          {copied ? 'Copied!' : 'Copy'}
        </span>
      </button>
      <button
        onClick={onDownload}
        style={{
          alignItems: 'center',
          background: editorTheme.primary,
          border: 'none',
          borderRadius: 4,
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          fontSize: 11,
          fontWeight: 600,
          padding: '4px 10px',
        }}
        type="button"
      >
        Download
      </button>
    </div>
  )
}
