import { editorTheme } from '@/features/design-token/ui/editor-theme'
import { DeckScreen } from '@/features/slide-deck/ui/DeckScreen'
import { useHashRoute } from '@/hooks/useHashRoute'
import { MasterScreen } from '@/screens/MasterScreen'

export function App() {
  const [route, navigate] = useHashRoute('master')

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
      <nav style={{ background: editorTheme.background, borderBottom: `1px solid ${editorTheme.border}`, display: 'flex', gap: 0 }}>
        <button onClick={() => navigate('master')} style={navStyle('master')} type="button">Master</button>
        <button onClick={() => navigate('deck')} style={navStyle('deck')} type="button">Deck</button>
      </nav>

      {route === 'master' && <MasterScreen />}
      {route === 'deck' && <DeckScreen />}
    </main>
  )
}
