import { useState } from 'react'
import { ChevronRight, CornerUpRight, QrCode, Star, StarOff, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/modal'
import { QrDialog } from '@/components/dialogs/qr-dialog'
import { CopyMenu, MoreMenu } from './pin-menus'
import { usePins } from '@/context/pins'
import { useSelection } from '@/context/selection'
import { useToast } from '@/context/toast'
import { cn } from '@/lib/cn'
import { formatIsoRelative } from '@/lib/date'
import { formatCoords } from '@/lib/geo'
import type { DigipinRecord } from '@/lib/storage'

function matches(pin: DigipinRecord, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const compact = q.replace(/[\s-]/g, '')
  return (
    (compact !== '' && pin.id.replace(/-/g, '').toLowerCase().includes(compact)) ||
    pin.address.toLowerCase().includes(q) ||
    formatCoords(pin.latitude, pin.longitude).includes(q)
  )
}

function PinItem({ pin, open, onToggle }: { pin: DigipinRecord; open: boolean; onToggle: () => void }) {
  const { selection, select } = useSelection()
  const { toggleFavourite, remove } = usePins()
  const toast = useToast()
  const [qrOpen, setQrOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const isSelected = selection?.digipin === pin.id

  const goTo = (reveal?: 'peek') => select(pin.latitude, pin.longitude, { address: pin.address || undefined, flyTo: true, reveal })

  const toggleFav = async () => {
    try {
      await toggleFavourite(pin.id)
    } catch {
      toast.show('Could not update the pin', 'error')
    }
  }
  const doRemove = async () => {
    try {
      await remove(pin.id)
      toast.show('Pin removed')
    } catch {
      toast.show('Could not remove the pin', 'error')
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border bg-bg2" data-selected={isSelected}>
      <button
        aria-expanded={open}
        onClick={() => {
          if (!open) goTo() // expanding a row recentres the map but leaves the sheet where it is
          onToggle()
        }}
        className={cn('flex w-full items-center gap-2.5 p-2.5 text-left transition-colors hover:bg-bg3', (open || isSelected) && 'bg-bg3')}
      >
        <span className="size-2 shrink-0 rounded-full bg-accent" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1">
              {pin.favourite && <Star size={13} className="shrink-0 text-amber-500" fill="currentColor" aria-label="Favourite" />}
              <span className="truncate font-mono text-[12.5px] font-semibold">{pin.id}</span>
            </span>
            <span className="shrink-0 text-[10.5px] text-dim">{formatIsoRelative(pin.createdAt)}</span>
          </span>
          <span className="line-clamp-2 text-[10.5px] text-dim">{pin.address || formatCoords(pin.latitude, pin.longitude)}</span>
        </span>
        <ChevronRight size={16} className={cn('shrink-0 text-dim transition-transform', open && 'rotate-90')} />
      </button>
      {open && (
        <div className="space-y-2.5 border-t p-2.5 text-[12px]">
          <div className="text-muted">
            Coordinates: <span className="text-fg">{formatCoords(pin.latitude, pin.longitude)}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <CopyMenu digipin={pin.id} address={pin.address} latitude={pin.latitude} longitude={pin.longitude} />
            <Button variant="icon" title="QR code" aria-label="Show QR code" onClick={() => setQrOpen(true)}>
              <QrCode size={15} />
            </Button>
            <Button
              variant="icon"
              title="Show on map"
              aria-label="Show on map"
              onClick={() => goTo('peek')}
            >
              <CornerUpRight size={15} />
            </Button>
            <Button
              variant="icon"
              title={pin.favourite ? 'Unmark favourite' : 'Mark as favourite'}
              aria-label={pin.favourite ? 'Unmark favourite' : 'Mark as favourite'}
              onClick={toggleFav}
            >
              {pin.favourite ? <StarOff size={15} /> : <Star size={15} />}
            </Button>
            <MoreMenu latitude={pin.latitude} longitude={pin.longitude} />
            <Button variant="icon" title="Delete" aria-label="Delete pin" className="text-danger" onClick={() => setConfirmOpen(true)}>
              <Trash2 size={15} />
            </Button>
          </div>
        </div>
      )}
      <QrDialog pin={pin.id} open={qrOpen} onOpenChange={setQrOpen} />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete Digipin"
        description={`Are you sure you want to delete ${pin.id}? This cannot be undone.`}
        onConfirm={doRemove}
      />
    </div>
  )
}

export function SavedPins({ query }: { query: string }) {
  const { pins, loading, error, showOnlyFavourites } = usePins()
  const [openId, setOpenId] = useState<string | null>(null)

  if (loading) return <Empty>Loading digipins…</Empty>
  if (error) return <Empty tone="error">{error}</Empty>

  const visible = pins.filter((p) => (!showOnlyFavourites || p.favourite) && matches(p, query))
  if (visible.length === 0) {
    if (pins.length === 0) return <Empty>No digipins yet.<br />Click on the map to add one.</Empty>
    if (showOnlyFavourites && !query.trim()) return <Empty>No favourites yet.<br />Star a pin to see it here.</Empty>
    return <Empty>No matching digipins.<br />Try a different search.</Empty>
  }

  return (
    <div className="flex flex-col gap-1.5">
      {visible.map((pin) => (
        <PinItem
          key={pin.id}
          pin={pin}
          open={openId === pin.id}
          onToggle={() => setOpenId((cur) => (cur === pin.id ? null : pin.id))}
        />
      ))}
    </div>
  )
}

function Empty({ children, tone }: { children: React.ReactNode; tone?: 'error' }) {
  return <div className={cn('px-2 py-6 text-center text-[12px] leading-[1.7]', tone === 'error' ? 'text-danger' : 'text-dim')}>{children}</div>
}
