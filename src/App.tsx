import { useCallback, useRef, useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { DeckScreen } from '@/features/slide-deck/ui/DeckScreen'
import { useHashRoute } from '@/hooks/useHashRoute'
import { importFromJson, saveDeckConfig, saveMasterConfig } from '@/lib/storage'
import { MasterScreen } from '@/screens/MasterScreen'

function ImportIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" x2="12" y1="15" y2="3" />
    </svg>
  )
}

function ExportIcon({ size = 14 }: { size?: number }) {
  return (
    <svg fill="none" height={size} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} viewBox="0 0 24 24" width={size}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  )
}

export function App() {
  const [route, navigate] = useHashRoute('master')
  const [showExport, setShowExport] = useState(false)
  const dirtyRef = useRef(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImport = useCallback(() => {
    fileInputRef.current?.click()
  }, [])

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const { master, deck } = importFromJson(reader.result as string)
        if (master) saveMasterConfig(master)
        if (deck) saveDeckConfig(deck)
        window.location.reload()
      } catch {
        alert('Invalid JSON file.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }, [])

  const handleDirtyChange = useCallback((dirty: boolean) => {
    dirtyRef.current = dirty
  }, [])

  const handleNavigate = (target: string) => {
    if (target === route) return
    if (dirtyRef.current) {
      const confirmed = window.confirm(
        '이 페이지를 벗어나면 마지막 저장 후 수정된 내용은 저장되지 않습니다.\n\n계속하시겠습니까?'
      )
      if (!confirmed) return
    }
    dirtyRef.current = false
    setShowExport(false)
    navigate(target)
  }

  const navStyle = (r: string) => ({
    background: route === r ? editorTheme.surface : 'transparent',
    border: 'none',
    borderBottom: route === r ? `2px solid ${editorTheme.primary}` : '2px solid transparent',
    color: route === r ? editorTheme.textPrimary : editorTheme.textSecondary,
    cursor: 'pointer' as const,
    fontSize: 12,
    fontWeight: 600,
    padding: '8px 16px',
  })

  return (
    <main style={{ display: 'grid', gridTemplateRows: 'auto minmax(0, 1fr)', height: '100dvh', overflow: 'hidden' }}>
      <nav style={{ alignItems: 'center', background: editorTheme.background, borderBottom: `1px solid ${editorTheme.border}`, display: 'flex', justifyContent: 'space-between', padding: '0 8px 0 0' }}>
        <div style={{ display: 'flex' }}>
          <button onClick={() => handleNavigate('master')} style={navStyle('master')} type="button">Master</button>
          <button onClick={() => handleNavigate('deck')} style={navStyle('deck')} type="button">Deck</button>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleImport}
            style={{
              alignItems: 'center',
              background: 'transparent',
              border: 'none',
              borderRadius: 4,
              color: editorTheme.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              gap: 4,
              padding: 4,
            }}
            title="Import JSON"
            type="button"
          >
            <ImportIcon />
            <span style={{ fontSize: 11, fontWeight: 600 }}>Import</span>
          </button>
          <button
            onClick={() => setShowExport(true)}
            style={{
              alignItems: 'center',
              background: 'transparent',
              border: 'none',
              borderRadius: 4,
              color: editorTheme.textSecondary,
              cursor: 'pointer',
              display: 'flex',
              gap: 4,
              padding: 4,
            }}
            title="Export"
            type="button"
          >
            <ExportIcon />
            <span style={{ fontSize: 11, fontWeight: 600 }}>Export</span>
          </button>
          <input
            accept=".json"
            onChange={handleFileChange}
            ref={fileInputRef}
            style={{ display: 'none' }}
            type="file"
          />
        </div>
      </nav>

      {route === 'master' && <MasterScreen onDirtyChange={handleDirtyChange} showExport={showExport} onCloseExport={() => setShowExport(false)} />}
      {route === 'deck' && <DeckScreen onDirtyChange={handleDirtyChange} showExport={showExport} onCloseExport={() => setShowExport(false)} />}
    </main>
  )
}
