import { useState } from 'react'
import { BottomSheet } from '@/components/ui/bottom-sheet'
import { SearchBox } from './search-box'
import { CurrentPin } from './current-pin'
import { PinnedSection } from './pinned-section'
import { useSheet } from '@/context/sheet'

/** Mobile layout: the selected pin is the peek header; search and saved pins sit in the scrollable body. */
export function MobileSheet({ onLiftChange }: { onLiftChange: (px: number) => void }) {
  const { snap, setSnap } = useSheet()
  const [query, setQuery] = useState('')
  return (
    <BottomSheet snap={snap} onSnapChange={setSnap} peek={<CurrentPin />} onLiftChange={onLiftChange}>
      <SearchBox value={query} onChange={setQuery} onFocus={() => setSnap('full')} />
      <PinnedSection query={query} />
    </BottomSheet>
  )
}
