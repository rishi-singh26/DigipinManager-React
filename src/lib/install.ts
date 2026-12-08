import { useSyncExternalStore } from 'react'

/** Chromium's install event; not in the DOM typings. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<unknown>
}

/** 'prompt': the browser can show its install dialog. 'ios': only the Share menu can. null: nothing to offer. */
export type InstallMode = 'prompt' | 'ios' | null

let deferred: BeforeInstallPromptEvent | null = null
let installed = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((listener) => listener())

// Registered on import: the event can fire before React has rendered anything.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as BeforeInstallPromptEvent
    installed = false
    emit()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    installed = true
    emit()
  })
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

// iPadOS reports itself as a Mac, but a Mac has no touch screen.
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

function getMode(): InstallMode {
  if (installed || isStandalone()) return null
  if (deferred) return 'prompt'
  return isIos() ? 'ios' : null
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useInstallMode(): InstallMode {
  return useSyncExternalStore(subscribe, getMode, () => null)
}

/** Shows the browser's install dialog. Each captured event can be used only once. */
export async function promptInstall(): Promise<void> {
  const event = deferred
  if (!event) return
  deferred = null
  emit()
  await event.prompt()
}
