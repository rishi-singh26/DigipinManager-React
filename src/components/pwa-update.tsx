import { useEffect, useRef } from 'react'
import { useRegisterSW } from 'virtual:pwa-register/react'
import { Button } from '@/components/ui/button'

const CHECK_INTERVAL_MS = 60 * 60 * 1000

/** Registers the service worker, looks for new versions, and offers to reload when one is ready. */
export function PwaUpdate() {
  const registration = useRef<ServiceWorkerRegistration | undefined>(undefined)
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_url, r) => {
      registration.current = r
    },
  })

  // An installed app can stay open for days without a navigation, which is when browsers check by themselves.
  useEffect(() => {
    const check = () => {
      if (document.visibilityState === 'visible' && navigator.onLine) registration.current?.update().catch(() => {})
    }
    const timer = window.setInterval(check, CHECK_INTERVAL_MS)
    document.addEventListener('visibilitychange', check)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])

  if (!needRefresh) return null
  return (
    <div
      role="status"
      className="anim-pop fixed left-1/2 top-[calc(60px+env(safe-area-inset-top))] z-[2000] flex w-max max-w-[calc(100vw-24px)] -translate-x-1/2 items-center gap-2 rounded-full border bg-sheet py-1.5 pl-4 pr-1.5 text-[13px] text-fg shadow-float"
    >
      <span>A new version is ready</span>
      <Button variant="toolbar" className="text-muted" onClick={() => setNeedRefresh(false)}>
        Later
      </Button>
      <Button variant="toolbar" className="rounded-full bg-btn text-white hover:bg-btn-hover" onClick={() => void updateServiceWorker(true)}>
        Reload
      </Button>
    </div>
  )
}
