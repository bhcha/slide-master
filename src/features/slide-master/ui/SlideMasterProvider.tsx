'use client'

import { createContext, type ReactNode, useContext } from 'react'

import type { SlideMaster } from '@/features/slide-master/model/types'

type SlideMasterProviderProps = {
  children: ReactNode
  master: SlideMaster
}

const SlideMasterContext = createContext<SlideMaster | null>(null)

export function SlideMasterProvider({
  children,
  master,
}: SlideMasterProviderProps) {
  return (
    <SlideMasterContext.Provider value={master}>
      {children}
    </SlideMasterContext.Provider>
  )
}

export const useSlideMaster = () => {
  const context = useContext(SlideMasterContext)

  if (!context) {
    throw new Error('useSlideMaster must be used within SlideMasterProvider')
  }

  return context
}
