import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

type ToastKind = 'info' | 'error'
interface ToastItem {
  id: number
  message: string
  kind: ToastKind
}
interface ToastApi {
  show: (message: string, kind?: ToastKind) => void
}
const ToastContext = createContext<ToastApi | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(0)
  const timers = useRef(new Map<number, number>())

  const show = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = nextId.current++
    setItems((prev) => [...prev.slice(-3), { id, message, kind }])
    timers.current.set(
      id,
      window.setTimeout(() => {
        setItems((prev) => prev.filter((t) => t.id !== id))
        timers.current.delete(id)
      }, kind === 'error' ? 4500 : 2200),
    )
  }, [])

  useEffect(() => {
    const t = timers.current
    return () => t.forEach((h) => clearTimeout(h))
  }, [])

  const api = useMemo(() => ({ show }), [show])
  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-16 z-[2000] md:bottom-6 md:top-auto flex flex-col items-center gap-2 px-4">
        {items.map((t) => (
          <div
            key={t.id}
            role={t.kind === 'error' ? 'alert' : 'status'}
            className={cn(
              'anim-fade backdrop-glass max-w-md rounded-full px-4 py-2 text-[13px] shadow-float',
              t.kind === 'error' ? 'bg-danger text-white' : 'border bg-glass text-fg',
            )}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
