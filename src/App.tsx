import { useCallback, useEffect, useRef, useState } from 'react'

import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { UI_TIMING } from '@/features/design-token/ui/ui-constants'
import { DeckScreen } from '@/features/slide-deck/ui/DeckScreen'
import { useHashRoute } from '@/hooks/useHashRoute'
import { useProjectFileState } from '@/hooks/useProjectFileState'
import {
  getCurrentFileName,
  isFileSystemSupported,
  newProject,
  openProjectFile,
type ProjectFile,
  saveProjectFile,
  saveProjectFileAs,
} from '@/lib/storage'
import { MasterScreen } from '@/screens/MasterScreen'

type AppStatus =
  | { kind: 'idle' }
  | { kind: 'success'; message: string }
  | { kind: 'error'; message: string }

export function App() {
  if (!isFileSystemSupported()) {
    return (
      <main style={{ alignItems: 'center', background: editorTheme.background, color: editorTheme.textPrimary, display: 'flex', flexDirection: 'column', gap: 16, height: '100dvh', justifyContent: 'center' }}>
        <h1 style={{ fontSize: 24, margin: 0 }}>Slide Master Studio</h1>
        <p style={{ color: editorTheme.textSecondary, fontSize: 14, maxWidth: 400, textAlign: 'center' }}>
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
  const [project, setProject] = useState<ProjectFile>(() => newProject())
  const [fileName, setFileName] = useState<string | null>(null)
  const [appStatus, setAppStatus] = useState<AppStatus>({ kind: 'idle' })
  const { clearDirty, dirty, dirtyRef, markDirty: markDirtyRaw } = useProjectFileState()
  const statusTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const isAbortError = (error: unknown) =>
    error instanceof DOMException && error.name === 'AbortError'

  const markDirty = useCallback(() => {
    markDirtyRaw()
    setAppStatus({ kind: 'idle' })
  }, [markDirtyRaw])

  const showStatus = useCallback((msg: string) => {
    setAppStatus({ kind: 'success', message: msg })
    if (statusTimerRef.current) clearTimeout(statusTimerRef.current)
    statusTimerRef.current = setTimeout(() => setAppStatus({ kind: 'idle' }), UI_TIMING.STATUS_MESSAGE_MS)
  }, [])

  const showError = useCallback((msg: string) => {
    setAppStatus({ kind: 'error', message: msg })
  }, [])

  const handleNew = useCallback(() => {
    if (dirtyRef.current) {
      if (!window.confirm('저장하지 않은 변경사항이 있습니다. 새 프로젝트를 만들까요?')) return
    }
    setProject(newProject())
    setFileName(null)
    clearDirty()
    showStatus('새 프로젝트')
  }, [clearDirty, dirtyRef, showStatus])

  const handleOpen = useCallback(async () => {
    if (dirtyRef.current) {
      if (!window.confirm('저장하지 않은 변경사항이 있습니다. 다른 파일을 열까요?')) return
    }
    try {
      const data = await openProjectFile()
      setProject(data)
      setFileName(getCurrentFileName())
      clearDirty()
      showStatus('열림')
    } catch (error) {
      if (isAbortError(error)) return
      showError(error instanceof Error ? error.message : '파일을 열지 못했습니다.')
    }
  }, [clearDirty, dirtyRef, showError, showStatus])

  const handleSave = useCallback(async (nextProject: ProjectFile = project) => {
    try {
      await saveProjectFile(nextProject)
      setFileName(getCurrentFileName())
      clearDirty()
      showStatus('저장됨')
    } catch (error) {
      if (isAbortError(error)) return
      showError(error instanceof Error ? error.message : '파일을 저장하지 못했습니다.')
      throw error
    }
  }, [project, clearDirty, showError, showStatus])

  const handleSaveAs = useCallback(async () => {
    try {
      await saveProjectFileAs(project)
      setFileName(getCurrentFileName())
      clearDirty()
      showStatus('저장됨')
    } catch (error) {
      if (isAbortError(error)) return
      showError(error instanceof Error ? error.message : '파일을 저장하지 못했습니다.')
      throw error
    }
  }, [project, clearDirty, showError, showStatus])

  // Ctrl+S
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault()
        void handleSave().catch(() => {})
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [handleSave])

  // beforeunload
  useEffect(() => {
    if (!dirty) return
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [dirty])

  const handleMasterChange = useCallback((master: ProjectFile['master']) => {
    setProject((prev) => ({ ...prev, master }))
    markDirty()
  }, [markDirty])

  const handleDeckChange = useCallback((deck: ProjectFile['deck']) => {
    setProject((prev) => ({ ...prev, deck }))
    markDirty()
  }, [markDirty])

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
  const statusText = appStatus.kind === 'success' ? ` — ${appStatus.message}` : dirty ? ' •' : ''
  const saveError = appStatus.kind === 'error' ? appStatus.message : null
  const statusColor = appStatus.kind === 'error'
    ? editorTheme.error
    : appStatus.kind === 'success'
      ? editorTheme.success
      : editorTheme.textSecondary

  return (
    <main style={{ display: 'grid', gridTemplateRows: 'auto minmax(0, 1fr)', height: '100dvh', overflow: 'hidden' }}>
      <nav style={{ alignItems: 'center', background: editorTheme.background, borderBottom: `1px solid ${editorTheme.border}`, display: 'flex', justifyContent: 'space-between', padding: '0 8px 0 0' }}>
        <div style={{ alignItems: 'center', display: 'flex', gap: 0 }}>
          <button onClick={handleNew} style={menuBtnStyle} title="새 프로젝트" type="button">New</button>
          <button onClick={handleOpen} style={menuBtnStyle} title="프로젝트 파일 열기" type="button">Open</button>
          <button onClick={() => { void handleSave().catch(() => {}) }} style={menuBtnStyle} title="저장 (Ctrl+S)" type="button">Save</button>
          <button onClick={() => { void handleSaveAs().catch(() => {}) }} style={menuBtnStyle} title="다른 이름으로 저장" type="button">Save As</button>
          <div style={{ background: editorTheme.border, height: 16, margin: '0 4px', width: 1 }} />
          <button onClick={() => navigate('master')} style={navStyle('master')} type="button">Master</button>
          <button onClick={() => navigate('deck')} style={navStyle('deck')} type="button">Deck</button>
        </div>
        <span style={{ color: statusColor, fontSize: 10, transition: 'color 0.3s' }}>
          {displayName}{statusText}{saveError ? ` — ${saveError}` : ''}
        </span>
      </nav>

      {route === 'master' && (
        <MasterScreen
          masterConfig={project.master}
          onDirtyChange={() => markDirty()}
          onMasterChange={handleMasterChange}
          onSave={(master) => handleSave({ ...project, master })}
          saveError={saveError}
        />
      )}
      {route === 'deck' && (
        <DeckScreen deckConfig={project.deck} masterConfig={project.master} onDeckChange={handleDeckChange} onDirtyChange={() => markDirty()} onSave={handleSave} saveError={saveError} />
      )}
    </main>
  )
}
