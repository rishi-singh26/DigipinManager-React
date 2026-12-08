import { useState } from 'react'
import type { AppleMapType } from '@/components/apple-map'

const STORAGE_KEY = 'digipin-map-type'

function readStored(): AppleMapType {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'satellite' ? 'satellite' : 'standard'
  } catch {
    return 'standard'
  }
}

/** The chosen map type, remembered across visits. */
export function useMapType() {
  const [mapType, setMapType] = useState<AppleMapType>(readStored)
  const choose = (next: AppleMapType) => {
    setMapType(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* storage unavailable: the choice still applies for this session */
    }
  }
  return [mapType, choose] as const
}
