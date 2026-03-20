import { useCallback, useRef, useState } from 'react'

export function useProjectFileState() {
  const dirtyRef = useRef(false)
  const [dirty, setDirty] = useState(false)

  const markDirty = useCallback(() => {
    dirtyRef.current = true
    setDirty(true)
  }, [])

  const clearDirty = useCallback(() => {
    dirtyRef.current = false
    setDirty(false)
  }, [])

  return { clearDirty, dirty, dirtyRef, markDirty }
}
