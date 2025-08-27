import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from '@/lib/context-providers/theme-provider.tsx'
import { DigipinStorageProvider } from '@/lib/context-providers/digipin-storage-provider.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="digipin-theme">
      <DigipinStorageProvider>
        <App />
      </DigipinStorageProvider>
    </ThemeProvider>
  </StrictMode>,
)
