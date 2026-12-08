import type { ReactNode } from 'react'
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

/** Choosing a row shows the place on the map and in the card above, which holds every action for it. */
function PinRow({ pin }: { pin: DigipinRecord }) {
  const { selection, select } = useSelection()
  const { toggleFavourite } = usePins()
  const toast = useToast()
  const isSelected = selection?.digipin === pin.id

  const toggleFav = async () => {
    try {
      await toggleFavourite(pin.id)
    } catch {
      toast.show('Could not update the pin', 'error')
    }
  }

  return (
    <li className={cn('flex items-center gap-2.5 pr-2 transition-colors hover:bg-sel', isSelected && 'bg-sel')} data-selected={isSelected}>
      <button
        type="button"
        aria-current={isSelected || undefined}
        onClick={() => select(pin.latitude, pin.longitude, { address: pin.address || undefined, flyTo: true, reveal: 'peek' })}
        className="min-w-0 flex-1 py-[11px] pl-4 text-left focus-visible:-outline-offset-2"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate font-mono text-[13.5px] font-semibold">{pin.id}</span>
          <span className="shrink-0 text-[11px] text-muted">{formatIsoRelative(pin.createdAt)}</span>
        </span>
        <span className="block truncate text-xs text-muted">{pin.address || formatCoords(pin.latitude, pin.longitude)}</span>
      </button>
      <button
        type="button"
        aria-label="Favourite"
        aria-pressed={pin.favourite}
        onClick={toggleFav}
        className={cn('shrink-0 p-1 text-lg leading-none', pin.favourite ? 'text-accent' : 'text-star-off')}
      >
        ★
      </button>
    </li>
  )
}

export function SavedPins({ query }: { query: string }) {
  const { pins, loading, error, showOnlyFavourites } = usePins()

  if (loading) return <Empty title="Loading…" />
  if (error) return <Empty title="Storage problem" tone="error">{error}</Empty>

  const visible = pins.filter((p) => (!showOnlyFavourites || p.favourite) && matches(p, query))
  if (visible.length === 0) {
    if (pins.length === 0) return <Empty title="No pins yet">Click the map, then pin a location.</Empty>
    if (showOnlyFavourites && !query.trim()) return <Empty title="No favourites yet">Star a pin to see it here.</Empty>
    return <Empty title="No results">Try a different search.</Empty>
  }

  return (
    <ul className="m-0 list-none divide-y divide-line overflow-hidden rounded-[14px] bg-card p-0 shadow-ring">
      {visible.map((pin) => (
        <PinRow key={pin.id} pin={pin} />
      ))}
    </ul>
  )
}

function Empty({ title, children, tone }: { title: string; children?: ReactNode; tone?: 'error' }) {
  return (
    <div className="rounded-[14px] bg-card px-3 py-7 text-center leading-normal text-muted shadow-ring">
      <b className={cn('block font-semibold', tone === 'error' ? 'text-danger' : 'text-fg')}>{title}</b>
      {children}
    </div>
  )
}
