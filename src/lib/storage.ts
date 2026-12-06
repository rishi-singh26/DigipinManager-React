import { decodeDigipin, formatDigipin } from './digipin'

/** Shape persisted in IndexedDB and used for JSON import/export. */
export interface DigipinRecord {
  id: string // the DIGIPIN, `XXX-XXX-XXXX`
  address: string
  latitude: number
  longitude: number
  favourite: boolean
  deleted: boolean
  createdAt: string // ISO
  updatedAt: string // ISO
}

const DB_NAME = 'digipin-db'
const DB_VERSION = 1
const STORE = 'digipins'

let dbPromise: Promise<IDBDatabase> | null = null

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise
  dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('Browser storage (IndexedDB) is not available.'))
      return
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE)) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('by_createdAt', 'createdAt')
        store.createIndex('by_updatedAt', 'updatedAt')
        store.createIndex('by_favourite', 'favourite')
        store.createIndex('by_deleted', 'deleted')
      }
    }
    req.onsuccess = () => {
      const db = req.result
      // Another tab upgrading the DB, or the browser evicting it: drop the cached handle.
      db.onversionchange = () => {
        db.close()
        dbPromise = null
      }
      db.onclose = () => {
        dbPromise = null
      }
      resolve(db)
    }
    req.onerror = () => reject(req.error ?? new Error('Could not open storage.'))
    req.onblocked = () => reject(new Error('Storage is blocked by another tab. Close other tabs and retry.'))
  }).catch((e) => {
    dbPromise = null // allow a retry
    throw e
  })
  return dbPromise
}

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error ?? new Error('Storage transaction aborted.'))
  })
}

export async function getAllRecords(): Promise<DigipinRecord[]> {
  const db = await openDB()
  const all = await request(db.transaction(STORE, 'readonly').objectStore(STORE).getAll() as IDBRequest<DigipinRecord[]>)
  return all.filter((r) => !r.deleted)
}

export async function getRecord(id: string): Promise<DigipinRecord | undefined> {
  const db = await openDB()
  return request(db.transaction(STORE, 'readonly').objectStore(STORE).get(id) as IDBRequest<DigipinRecord | undefined>)
}

export async function putRecord(record: DigipinRecord): Promise<void> {
  const db = await openDB()
  const tx = db.transaction(STORE, 'readwrite')
  tx.objectStore(STORE).put(record)
  await txDone(tx)
}

export async function deleteRecord(id: string): Promise<void> {
  const db = await openDB()
  const tx = db.transaction(STORE, 'readwrite')
  tx.objectStore(STORE).delete(id)
  await txDone(tx)
}

export interface ImportSummary {
  added: number
  updated: number
  unchanged: number
  skipped: number
}

/** Merge records in one transaction: new ids are added, existing ids keep whichever copy is newer. */
export async function mergeRecords(records: DigipinRecord[]): Promise<Pick<ImportSummary, 'added' | 'updated' | 'unchanged'>> {
  const db = await openDB()
  const tx = db.transaction(STORE, 'readwrite')
  const store = tx.objectStore(STORE)
  const summary = { added: 0, updated: 0, unchanged: 0 }
  for (const rec of records) {
    const existing = await request(store.get(rec.id) as IDBRequest<DigipinRecord | undefined>)
    if (!existing) {
      store.put(rec)
      summary.added++
    } else if (Date.parse(rec.updatedAt) > Date.parse(existing.updatedAt)) {
      store.put({ ...rec, createdAt: existing.createdAt })
      summary.updated++
    } else {
      summary.unchanged++
    }
  }
  await txDone(tx)
  return summary
}

// ── Import parsing ──────────────────────────────────────────────

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isIso = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v))

/**
 * Validate untrusted JSON (an array of records, or `{ pins: [...] }`).
 * Invalid entries are skipped, never thrown on; a wholly wrong shape throws.
 */
export function parseImport(json: unknown, now: Date = new Date()): { records: DigipinRecord[]; skipped: number } {
  const list = Array.isArray(json) ? json : isObject(json) && Array.isArray(json.pins) ? json.pins : null
  if (!list) throw new Error('This file is not a Digipin export.')

  const byId = new Map<string, DigipinRecord>()
  let skipped = 0
  for (const item of list) {
    if (!isObject(item) || typeof item.id !== 'string' || item.deleted === true) {
      skipped++
      continue
    }
    const id = formatDigipin(item.id)
    const centre = id ? decodeDigipin(id) : null
    if (!id || !centre) {
      skipped++
      continue
    }
    const hasCoords = typeof item.latitude === 'number' && typeof item.longitude === 'number'
    const latitude = hasCoords ? (item.latitude as number) : centre.latitude
    const longitude = hasCoords ? (item.longitude as number) : centre.longitude
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
      skipped++
      continue
    }
    const createdAt = isIso(item.createdAt) ? item.createdAt : now.toISOString()
    const record: DigipinRecord = {
      id,
      address: typeof item.address === 'string' ? item.address : '',
      latitude,
      longitude,
      favourite: item.favourite === true,
      deleted: false,
      createdAt,
      updatedAt: isIso(item.updatedAt) ? item.updatedAt : createdAt,
    }
    const dup = byId.get(id)
    if (!dup || Date.parse(record.updatedAt) > Date.parse(dup.updatedAt)) byId.set(id, record)
  }
  return { records: [...byId.values()], skipped }
}
