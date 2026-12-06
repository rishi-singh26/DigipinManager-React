import { useCallback } from 'react'
import { useToast } from '@/context/toast'

function legacyCopy(text: string): boolean {
  const ta = document.createElement('textarea')
  ta.value = text
  ta.setAttribute('readonly', '')
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0'
  document.body.appendChild(ta)
  ta.select()
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    document.body.removeChild(ta)
  }
}

export function useClipboard() {
  const toast = useToast()
  return useCallback(
    async (text: string, label = 'Copied') => {
      let ok = false
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(text)
          ok = true
        }
      } catch {
        ok = false
      }
      if (!ok) ok = legacyCopy(text)
      toast.show(ok ? label : 'Could not copy to clipboard', ok ? 'info' : 'error')
    },
    [toast],
  )
}
