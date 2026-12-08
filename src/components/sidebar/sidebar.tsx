import { useState } from 'react'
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
        'relative flex shrink-0 flex-col overflow-hidden border-r bg-side transition-[width] duration-[250ms] ease-[cubic-bezier(.28,.11,.32,1)] motion-reduce:transition-none',
        collapsed ? 'w-0 border-r-0' : 'w-[340px]',
      )}
    >
      <div className="flex h-full w-[340px] flex-col gap-5 overflow-y-auto p-4">
        <SearchBox value={query} onChange={setQuery} />
        <CurrentPin />
        <PinnedSection query={query} />
      </div>
    </aside>
  )
}
