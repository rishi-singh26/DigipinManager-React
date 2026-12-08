import { WifiOff } from 'lucide-react'
import { useOnline } from '@/hooks/use-online'

export function OfflineBanner() {
  const online = useOnline()
  return (
    <div role="status" className="shrink-0">
      {!online && (
        <p className="m-0 flex items-center justify-center gap-2 border-b bg-side px-3.5 py-1.5 text-center text-xs text-muted">
          <WifiOff size={14} className="shrink-0" aria-hidden />
          You're offline. DIGIPINs and saved pins still work; the map and search need a connection.
        </p>
      )}
    </div>
  )
}
