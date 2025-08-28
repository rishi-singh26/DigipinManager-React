import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {ThemeProvider} from '@/lib/context-providers/theme-provider.tsx'
import {DigipinStorageProvider} from '@/lib/context-providers/digipin-storage-provider.tsx'
import {StateProvider} from "@/lib/context-providers/state-provider.tsx";
import {OverlayProvider} from "@/lib/context-providers/overlay-provider.tsx";

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <StateProvider>
            <ThemeProvider>
                <DigipinStorageProvider>
                    <OverlayProvider>
                        <App/>
                    </OverlayProvider>
                </DigipinStorageProvider>
            </ThemeProvider>
        </StateProvider>
    </StrictMode>,
)
