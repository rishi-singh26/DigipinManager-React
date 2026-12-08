import { SavedPins } from './saved-pins'
import { usePins } from '@/context/pins'
import { cn } from '@/lib/cn'

/** "Pinned" header with the All / Favourites filter, followed by the saved list. */
export function PinnedSection({ query }: { query: string }) {
  const { showOnlyFavourites, setShowOnlyFavourites } = usePins()
  const segment = (favourites: boolean, label: string) => (
    <button
      type="button"
      aria-pressed={showOnlyFavourites === favourites}
      onClick={() => setShowOnlyFavourites(favourites)}
      className={cn('h-7 rounded-[7px] px-3 text-xs', showOnlyFavourites === favourites && 'bg-card font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.15)]')}
    >
      {label}
    </button>
  )
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <h2 className="m-0 text-[17px] font-semibold tracking-[-0.02em]">Pinned</h2>
        <div role="group" aria-label="Filter" className="flex rounded-[9px] bg-fill p-0.5">
          {segment(false, 'All')}
          {segment(true, 'Favourites')}
        </div>
      </div>
      <SavedPins query={query} />
    </div>
  )
}
