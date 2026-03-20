import { useCallback, useEffect, useRef, useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { DeckScreen } from '@/features/slide-deck/ui/DeckScreen'
import { useHashRoute } from '@/hooks/useHashRoute'
import {
  autoSave,
  clearAutoSave,
  getCurrentFileName,
  isFileSystemSupported,
  loadAutoSave,
  newProject,
  openProjectFile,
  type ProjectFile,
  saveProjectFile,
  saveProjectFileAs,
} from '@/lib/storage'
import { MasterScreen } from '@/screens/MasterScreen'

export function App() {
  if (!isFileSystemSupported()) {
    return (
      <main style={{ alignItems: 'center', background: '#1e1e1e', color: '#e0e0e0', display: 'flex', flexDirection: 'column', gap: 16, height: '100dvh', justifyContent: 'center' }}>
        <h1 style={{ fontSize: 24, margin: 0 }}>Slide Master Studio</h1>
        <p style={{ color: '#999', fontSize: 14, maxWidth: 400, textAlign: 'center' }}>
          이 앱은 File System Access API가 필요합니다.<br />
          Chrome 또는 Edge 브라우저에서 열어주세요.
        </p>
      </main>
    )
  }

  return <AppContent />
}

function AppContent() {
  const [route, navigate] = useHashRoute('master')
  const [project, setProject] = useState<ProjectFile | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('')
  const dirtyRef = useRef(false)
  const [dirty, setDirty] = useState(false)

  // Load autosave on mount
  useEffect(() => {
    const saved = loadAutoSave()
    if (saved) {
      setProject(saved)
    } else {
      setProject(newProject())
    }
  }, [])

  // Autosave on changes
  useEffect(() => {
    if (project) autoSave(project)
  }, [project])

  // Ctrl+S shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  })

  // beforeunload
  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  const markDirty = useCallback(() => {
    dirtyRef.current = true
    setDirty(true)
    setStatus('')
  }, [])

  const clearDirty = useCallback(() => {
    dirtyRef.current = false
    setDirty(false)
  }, [])

  const showStatus = useCallback((msg: string) => {
    setStatus(msg)
    setTimeout(() => setStatus(''), 2000)
  }, [])

  const handleNew = useCallback(() => {
    if (dirtyRef.current) {
      const confirmed = window.confirm('저장하지 않은 변경사항이 있습니다. 새 프로젝트를 만들까요?')
      if (!confirmed) return
    }
    setProject(newProject())
    setFileName(null)
    clearAutoSave()
    clearDirty()
    showStatus('새 프로젝트')
  }, [clearDirty, showStatus])

  const handleOpen = useCallback(async () => {
    if (dirtyRef.current) {
      const confirmed = window.confirm('저장하지 않은 변경사항이 있습니다. 다른 파일을 열까요?')
      if (!confirmed) return
    }
    try {
      const data = await openProjectFile()
      setProject(data)
      setFileName(getCurrentFileName())
      clearDirty()
      showStatus('열림')
    } catch {
      // User cancelled
    }
  }, [clearDirty, showStatus])

  const handleSave = useCallback(async () => {
    if (!project) return
    try {
      await saveProjectFile(project)
      setFileName(getCurrentFileName())
      clearDirty()
      showStatus('저장됨')
    } catch {
      // User cancelled (first save triggers Save As)
    }
  }, [project, clearDirty, showStatus])

  const handleSaveAs = useCallback(async () => {
    if (!project) return
    try {
      await saveProjectFileAs(project)
      setFileName(getCurrentFileName())
      clearDirty()
      showStatus('저장됨')
    } catch {
      // User cancelled
    }
  }, [project, clearDirty, showStatus])

  const handleMasterChange = useCallback((master: ProjectFile['master']) => {
    setProject((prev) => prev ? { ...prev, master } : null)
    markDirty()
  }, [markDirty])

  const handleDeckChange = useCallback((deck: ProjectFile['deck']) => {
    setProject((prev) => prev ? { ...prev, deck } : null)
    markDirty()
  }, [markDirty])

  const handleNavigate = (target: string) => {
    if (target === route) return
    navigate(target)
  }

  if (!project) {
    return (
      <main style={{ alignItems: 'center', background: '#1e1e1e', color: '#999', display: 'flex', height: '100dvh', justifyContent: 'center' }}>
        Loading...
      </main>
    )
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

  const menuBtnStyle = {
    alignItems: 'center' as const,
    background: 'transparent',
    border: 'none',
    borderRadius: 4,
    color: editorTheme.textSecondary,
    cursor: 'pointer' as const,
    display: 'flex',
    fontSize: 11,
    fontWeight: 600,
    gap: 4,
    padding: '4px 8px',
  }

  const displayName = fileName ?? 'Untitled'
  const statusText = status
    ? ` — ${status}`
    : dirty
      ? ' •'
      : ''

  return (
    <main style={{ display: 'grid', gridTemplateRows: 'auto minmax(0, 1fr)', height: '100dvh', overflow: 'hidden' }}>
      <nav style={{ alignItems: 'center', background: editorTheme.background, borderBottom: `1px solid ${editorTheme.border}`, display: 'flex', justifyContent: 'space-between', padding: '0 8px 0 0' }}>
        <div style={{ alignItems: 'center', display: 'flex', gap: 0 }}>
          {/* File operations */}
          <button onClick={handleNew} style={menuBtnStyle} title="새 프로젝트" type="button">New</button>
          <button onClick={handleOpen} style={menuBtnStyle} title="프로젝트 파일 열기" type="button">Open</button>
          <button onClick={handleSave} style={menuBtnStyle} title="프로젝트 저장 (Ctrl+S)" type="button">Save</button>
          <button onClick={handleSaveAs} style={menuBtnStyle} title="다른 이름으로 저장" type="button">Save As</button>

          <div style={{ background: editorTheme.border, height: 16, margin: '0 4px', width: 1 }} />

          {/* Screen tabs */}
          <button onClick={() => handleNavigate('master')} style={navStyle('master')} type="button">Master</button>
          <button onClick={() => handleNavigate('deck')} style={navStyle('deck')} type="button">Deck</button>
        </div>

        <span style={{ color: status === '저장됨' || status === '열림' ? '#2d8a4e' : editorTheme.textSecondary, fontSize: 10, transition: 'color 0.3s' }}>
          {displayName}{statusText}
        </span>
      </nav>

      {route === 'master' && (
        <MasterScreen
          masterConfig={project.master}
          onMasterChange={handleMasterChange}
          onDirtyChange={() => markDirty()}
        />
      )}
      {route === 'deck' && (
        <DeckScreen
          deckConfig={project.deck}
          masterConfig={project.master}
          onDeckChange={handleDeckChange}
          onDirtyChange={() => markDirty()}
        />
      )}
    </main>
  )
}
