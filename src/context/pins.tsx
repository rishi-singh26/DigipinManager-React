import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  deleteRecord,
  getAllRecords,
  getRecord,
  mergeRecords,
  parseImport,
  putRecord,
  type DigipinRecord,
  type ImportSummary,
} from '@/lib/storage'
import { requestPersistentStorage } from '@/lib/persist'

export type NewPin = Pick<DigipinRecord, 'id' | 'address' | 'latitude' | 'longitude'>

interface PinsState {
  /** Saved pins: favourites first, then newest first. */
  pins: DigipinRecord[]
  loading: boolean
  error: string | null
  showOnlyFavourites: boolean
  setShowOnlyFavourites: (v: boolean) => void
  isSaved: (id: string) => boolean
  /** Resolves 'exists' (and changes nothing) when the DIGIPIN is already saved. */
  add: (pin: NewPin) => Promise<'added' | 'exists'>
  toggleFavourite: (id: string) => Promise<void>
  remove: (id: string) => Promise<void>
  importJson: (json: unknown) => Promise<ImportSummary>
  reload: () => Promise<void>
}

const PinsContext = createContext<PinsState | null>(null)

const byUpdatedDesc = (a: DigipinRecord, b: DigipinRecord) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)

export function PinsProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<DigipinRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showOnlyFavourites, setShowOnlyFavourites] = useState(false)

  const reload = useCallback(async () => {
    try {
      setRecords(await getAllRecords())
      setError(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load saved digipins.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    getAllRecords()
      .then((all) => !cancelled && setRecords(all))
      .catch((e) => !cancelled && setError(e instanceof Error ? e.message : 'Could not load saved digipins.'))
      .finally(() => !cancelled && setLoading(false))
    return () => {
      cancelled = true
    }
  }, [])

  const upsertState = useCallback((rec: DigipinRecord) => {
    setRecords((prev) => [...prev.filter((p) => p.id !== rec.id), rec])
  }, [])

  const add = useCallback<PinsState['add']>(
    async (pin) => {
      if (await getRecord(pin.id)) return 'exists'
      const now = new Date().toISOString()
      const rec: DigipinRecord = { ...pin, favourite: false, deleted: false, createdAt: now, updatedAt: now }
      await putRecord(rec)
      upsertState(rec)
      void requestPersistentStorage()
      return 'added'
    },
    [upsertState],
  )

  const toggleFavourite = useCallback(
    async (id: string) => {
      const existing = await getRecord(id) // source of truth, never a stale closure
      if (!existing) return
      const rec = { ...existing, favourite: !existing.favourite, updatedAt: new Date().toISOString() }
      await putRecord(rec)
      upsertState(rec)
    },
    [upsertState],
  )

  const remove = useCallback(async (id: string) => {
    await deleteRecord(id)
    setRecords((prev) => prev.filter((p) => p.id !== id))
  }, [])

  const importJson = useCallback<PinsState['importJson']>(
    async (json) => {
      const { records: parsed, skipped } = parseImport(json)
      const merged = await mergeRecords(parsed)
      await reload()
      void requestPersistentStorage()
      return { ...merged, skipped }
    },
    [reload],
  )

  const pins = useMemo(() => {
    const favs = records.filter((r) => r.favourite).sort(byUpdatedDesc)
    const rest = records.filter((r) => !r.favourite).sort(byUpdatedDesc)
    return [...favs, ...rest]
  }, [records])

  const ids = useMemo(() => new Set(records.map((r) => r.id)), [records])
  const isSaved = useCallback((id: string) => ids.has(id), [ids])

  const value = useMemo<PinsState>(
    () => ({ pins, loading, error, showOnlyFavourites, setShowOnlyFavourites, isSaved, add, toggleFavourite, remove, importJson, reload }),
    [pins, loading, error, showOnlyFavourites, isSaved, add, toggleFavourite, remove, importJson, reload],
  )
  return <PinsContext.Provider value={value}>{children}</PinsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePins(): PinsState {
  const ctx = useContext(PinsContext)
  if (!ctx) throw new Error('usePins must be used within PinsProvider')
  return ctx
}
