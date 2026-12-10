'use client'

import { createContext, useContext } from 'react'
import type { HomeFocus } from '@/lib/site-config'

const FocusContext = createContext<HomeFocus>('sports')

export function FocusProvider({ focus, children }: { focus: HomeFocus; children: React.ReactNode }) {
  return <FocusContext.Provider value={focus}>{children}</FocusContext.Provider>
}

export function useFocus() {
  return useContext(FocusContext)
}
