import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { ThemeProvider } from '@/context/theme'
import { ToastProvider } from '@/context/toast'
import { SheetProvider } from '@/context/sheet'
import { PinsProvider } from '@/context/pins'
import { SelectionProvider } from '@/context/selection'
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })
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
            </SelectionProvider>
          </PinsProvider>
        </SheetProvider>
      </ToastProvider>
    </ThemeProvider>
  </StrictMode>,
)
