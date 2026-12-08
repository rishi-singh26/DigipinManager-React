import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { ThemeProvider } from '@/context/theme'
import { ToastProvider } from '@/context/toast'
import { SheetProvider } from '@/context/sheet'
import { PinsProvider } from '@/context/pins'
import { SelectionProvider } from '@/context/selection'
import { PwaUpdate } from '@/components/pwa-update'
import '@/lib/install' // listen for the install prompt before React renders

// Drop the OpenStreetMap tiles that earlier versions cached.
globalThis.caches?.delete('osm-tiles').catch(() => {})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ToastProvider>
        <SheetProvider>
          <PinsProvider>
            <SelectionProvider>
              <App />
              <PwaUpdate />
            </SelectionProvider>
          </PinsProvider>
        </SheetProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
