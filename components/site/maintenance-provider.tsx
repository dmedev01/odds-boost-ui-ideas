'use client'

import { createContext, useContext } from 'react'
import { isPaused, type Maintenance, type MaintenanceAction } from '@/lib/maintenance'

const MaintenanceContext = createContext<Maintenance | null>(null)

export function MaintenanceProvider({ value, children }: { value: Maintenance | null; children: React.ReactNode }) {
  return <MaintenanceContext.Provider value={value}>{children}</MaintenanceContext.Provider>
}

/** True while a maintenance window is active and `action` is switched off for it. */
export function useActionPaused(action: MaintenanceAction) {
  return isPaused(useContext(MaintenanceContext), action)
}
