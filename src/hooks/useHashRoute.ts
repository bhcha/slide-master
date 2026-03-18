import { useCallback, useEffect, useState } from 'react'

export function useHashRoute(defaultRoute = 'master'): [string, (route: string) => void] {
  const getRoute = () => {
    const hash = window.location.hash.replace(/^#\/?/, '')
    return hash || defaultRoute
  }

  const [route, setRoute] = useState(getRoute)

  useEffect(() => {
    const handler = () => setRoute(getRoute())
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  }, [])

  const navigate = useCallback((r: string) => {
    window.location.hash = `#/${r}`
  }, [])

  return [route, navigate]
}
