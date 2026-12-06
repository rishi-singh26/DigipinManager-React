import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useIsMobile } from '@/hooks/use-media-query'
import type { Snap } from '@/lib/sheet-math'

export type Reveal = 'peek' | 'half'

interface SheetState {
  /** True when the bottom sheet (not the sidebar) is in use. */
  mobile: boolean
  snap: Snap
  setSnap: (s: Snap) => void
  /** Move the sheet to a snap in response to navigation. No-op on desktop or when `to` is undefined. */
  reveal: (to?: Reveal) => void
}

const SheetContext = createContext<SheetState | null>(null)

export function SheetProvider({ children }: { children: ReactNode }) {
  const mobile = useIsMobile()
  const [snap, setSnap] = useState<Snap>('peek')
  const reveal = useCallback(
    (to?: Reveal) => {
      if (mobile && to) setSnap(to)
    },
    [mobile],
  )
  const value = useMemo(() => ({ mobile, snap, setSnap, reveal }), [mobile, snap, reveal])
  return <SheetContext.Provider value={value}>{children}</SheetContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSheet(): SheetState {
  const ctx = useContext(SheetContext)
  if (!ctx) throw new Error('useSheet must be used within SheetProvider')
  return ctx
}
