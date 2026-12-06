import { useState } from 'react'
import { MapPinned } from 'lucide-react'
import { SearchBox } from './search-box'
import { CurrentPin } from './current-pin'
import { PinnedSection } from './pinned-section'
import { cn } from '@/lib/cn'

/** Desktop sidebar. On mobile the same content lives in the bottom sheet (see mobile-sheet.tsx). */
export function Sidebar({ collapsed }: { collapsed: boolean }) {
  const [query, setQuery] = useState('')
  return (
    <aside
      id="sidebar"
      inert={collapsed}
      aria-label="Saved digipins"
      className={cn(
        'relative flex shrink-0 flex-col overflow-hidden border-r bg-bg transition-[width] duration-200 ease-[cubic-bezier(.4,0,.2,1)]',
        collapsed ? 'w-0 border-r-0' : 'w-80',
      )}
    >
      <div className="flex h-full w-80 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-fg text-bg">
            <MapPinned size={17} />
          </div>
          <div>
            <div className="text-sm font-semibold">Digipin Manager</div>
            <div className="text-[10px] tracking-[0.05em] text-dim">v1.0.0</div>
          </div>
        </div>
        <SearchBox value={query} onChange={setQuery} />
        <CurrentPin />
        <PinnedSection query={query} />
      </div>
    </aside>
  )
}
