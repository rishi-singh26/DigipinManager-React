import { SavedPins } from './saved-pins'
import { usePins } from '@/context/pins'
import { cn } from '@/lib/cn'

/** "Pinned Items" header with the favourites filter, followed by the saved list. */
export function PinnedSection({ query }: { query: string }) {
  const { showOnlyFavourites, setShowOnlyFavourites } = usePins()
  return (
    <>
      <div className="mt-1 flex items-center justify-between">
        <div className="text-[9.5px] uppercase tracking-[0.1em] text-dim">Pinned Items</div>
        <button
          aria-pressed={showOnlyFavourites}
          onClick={() => setShowOnlyFavourites(!showOnlyFavourites)}
          className={cn(
            'rounded-sm px-2 py-1 text-[12px] font-medium transition-colors',
            showOnlyFavourites ? 'bg-accent text-white' : 'text-accent hover:bg-bg3',
          )}
        >
          Favourites
        </button>
      </div>
      <SavedPins query={query} />
    </>
  )
}
