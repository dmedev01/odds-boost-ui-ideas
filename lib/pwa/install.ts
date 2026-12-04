'use client'

import { useSyncExternalStore } from 'react'

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type InstallPlatform = 'installed' | 'ios' | 'android' | 'other'

let deferredPrompt: InstallPromptEvent | null = null
let justInstalled = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    // Keep Chrome's own install bar from covering the bottom nav; players install from our menu instead.
    event.preventDefault()
    deferredPrompt = event as InstallPromptEvent
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferredPrompt = null
    justInstalled = true
    emit()
  })
}

function detectPlatform(): InstallPlatform {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  if (standalone || justInstalled) return 'installed'
  const ua = navigator.userAgent
  // iPadOS reports itself as a Mac; touch support tells them apart.
  if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  if (/Android/i.test(ua)) return 'android'
  return 'other'
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const media = window.matchMedia('(display-mode: standalone)')
  media.addEventListener('change', listener)
  return () => {
    listeners.delete(listener)
    media.removeEventListener('change', listener)
  }
}

const getSnapshot = () => `${detectPlatform()}:${deferredPrompt ? 1 : 0}`
const getServerSnapshot = () => 'other:0'

export function useInstallApp() {
  const [platform, canPrompt] = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot).split(':')
  return {
    platform: platform as InstallPlatform,
    /** True when the browser can show its own one-tap install dialog (Chrome, Edge, Samsung Internet). */
    canPrompt: canPrompt === '1',
    async prompt() {
      const event = deferredPrompt
      if (!event) return false
      try {
        await event.prompt()
      } catch {
        return false
      }
      deferredPrompt = null
      await event.userChoice
      emit()
      return true
    },
  }
}
