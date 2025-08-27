import * as React from "react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// Digipin record type as per requirements
export interface DigipinRecord {
  id: string;
  address: string;
  latitude: number;
  longitude: number;
  favourite: boolean;
  deleted: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

// Minimal IndexedDB helper embedded in this file to keep changes small
const DB_NAME = "digipin-db";
const DB_VERSION = 1;
const STORE_NAME = "digipins" as const;

type TxMode = "readonly" | "readwrite";

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "id" });
        // Useful indexes if needed later
        store.createIndex("by_createdAt", "createdAt");
        store.createIndex("by_updatedAt", "updatedAt");
        store.createIndex("by_favourite", "favourite");
        store.createIndex("by_deleted", "deleted");
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function withStore<T = unknown>(mode: TxMode, fn: (store: IDBObjectStore) => void): Promise<T> {
    const db = await openDB();
    return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store_1 = tx.objectStore(STORE_NAME);
        tx.oncomplete = () => resolve((undefined as unknown) as T);
        tx.onerror = () => reject(tx.error);
        fn(store_1);
    });
}

async function getAllDigipins(): Promise<DigipinRecord[]> {
    const db = await openDB();
    return await new Promise<DigipinRecord[]>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result || []) as DigipinRecord[]);
        req.onerror = () => reject(req.error);
    });
}

function putDigipin(record: DigipinRecord): Promise<void> {
  return withStore<void>("readwrite", store => {
    store.put(record);
  });
}


function deleteDigipin(id: string): Promise<void> {
  return withStore<void>("readwrite", store => {
    store.delete(id);
  });
}

// Context state and API`
export interface DigipinStorageContextValue {
  digipins: DigipinRecord[];
  loading: boolean;
  error: string | null;
  add: (pin: Omit<DigipinRecord, "createdAt" | "updatedAt" | "deleted" | "favourite">) => Promise<void>;
  upsert: (pin: DigipinRecord) => Promise<void>;
  update: (id: string, updates: Partial<Omit<DigipinRecord, "id" | "createdAt">>) => Promise<void>;
  removeHard: (id: string) => Promise<void>;
  markDeleted: (id: string, deleted?: boolean) => Promise<void>;
  toggleFavourite: (id: string) => Promise<void>;
  refresh: () => Promise<void>;
}

const initialCtx: DigipinStorageContextValue = {
  digipins: [],
  loading: true,
  error: null,
  add: async () => {},
  upsert: async () => {},
  update: async () => {},
  removeHard: async () => {},
  markDeleted: async () => {},
  toggleFavourite: async () => {},
  refresh: async () => {},
};

const DigipinStorageContext = createContext<DigipinStorageContextValue>(initialCtx);

export interface DigipinStorageProviderProps {
  children: React.ReactNode;
}

export function DigipinStorageProvider({ children }: DigipinStorageProviderProps) {
  const [digipins, setDigipins] = useState<DigipinRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const all = await getAllDigipins();
      // sort by updatedAt desc for consistency
      all.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));
      setDigipins(all);
    } catch (e) {
      setError((e as Error)?.message ?? String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // initial load
    refresh();
  }, [refresh]);

  const add = useCallback(async (pin: Omit<DigipinRecord, "createdAt" | "updatedAt" | "deleted" | "favourite">) => {
    const now = new Date().toISOString();
    const record: DigipinRecord = { ...pin, createdAt: now, updatedAt: now, deleted: false, favourite: false };
    await putDigipin(record);
    setDigipins(prev => {
      const next = [record, ...prev.filter(p => p.id !== record.id)];
      next.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));
      return next;
    });
  }, []);

  const upsert = useCallback(async (pin: DigipinRecord) => {
    const record = { ...pin, updatedAt: new Date().toISOString(), createdAt: pin.createdAt ?? new Date().toISOString() };
    await putDigipin(record);
    setDigipins(prev => {
      const exists = prev.some(p => p.id === record.id);
      const next = exists ? prev.map(p => (p.id === record.id ? record : p)) : [record, ...prev];
      next.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : a.updatedAt > b.updatedAt ? -1 : 0));
      return next;
    });
  }, []);

  const update = useCallback(async (id: string, updates: Partial<Omit<DigipinRecord, "id" | "createdAt">>) => {
    setDigipins(prev => prev);
    const existing = digipins.find(p => p.id === id);
    if (!existing) return;
    const record: DigipinRecord = { ...existing, ...updates, id, updatedAt: new Date().toISOString() };
    await putDigipin(record);
    setDigipins(prev => prev.map(p => (p.id === id ? record : p)));
  }, [digipins]);

  const removeHard = useCallback(async (id: string) => {
    await deleteDigipin(id);
    setDigipins(prev => prev.filter(p => p.id !== id));
  }, []);

  const markDeleted = useCallback(async (id: string, deleted: boolean = true) => {
    const existing = digipins.find(p => p.id === id);
    if (!existing) return;
    const record: DigipinRecord = { ...existing, deleted, updatedAt: new Date().toISOString() };
    await putDigipin(record);
    setDigipins(prev => prev.map(p => (p.id === id ? record : p)));
  }, [digipins]);

  const toggleFavourite = useCallback(async (id: string) => {
    const existing = digipins.find(p => p.id === id);
    if (!existing) return;
    const record: DigipinRecord = { ...existing, favourite: !existing.favourite, updatedAt: new Date().toISOString() };
    await putDigipin(record);
    setDigipins(prev => prev.map(p => (p.id === id ? record : p)));
  }, [digipins]);

  const value = useMemo<DigipinStorageContextValue>(() => ({
    digipins,
    loading,
    error,
    add,
    upsert,
    update,
    removeHard,
    markDeleted,
    toggleFavourite,
    refresh,
  }), [digipins, loading, error, add, upsert, update, removeHard, markDeleted, toggleFavourite, refresh]);

  return (
    <DigipinStorageContext.Provider value={value}>
      {children}
    </DigipinStorageContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useDigipinStorage = () => {
  const ctx = useContext(DigipinStorageContext);
  if (!ctx) throw new Error("useDigipinStorage must be used within a DigipinStorageProvider");
  return ctx;
};
