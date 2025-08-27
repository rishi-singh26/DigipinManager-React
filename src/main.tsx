import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { ThemeProvider } from '@/components/theaming/theme-provider.tsx'
import { DigipinStorageProvider } from '@/components/storage/digipin-storage-provider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="digipin-theme">
      <DigipinStorageProvider>
        <App />
      </DigipinStorageProvider>
    </ThemeProvider>
  </StrictMode>,
)
