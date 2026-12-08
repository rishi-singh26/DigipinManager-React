import { useEffect, useState } from 'react'
import { PanelLeft } from 'lucide-react'
import MapView from '@/components/map-view'
import { Sidebar } from '@/components/sidebar/sidebar'
import { MobileSheet } from '@/components/sidebar/mobile-sheet'
import { AppMenu } from '@/components/app-menu'
import { Button } from '@/components/ui/button'
import { StorageNotice } from '@/components/dialogs/storage-notice'
import { ConvertDialog } from '@/components/dialogs/convert-dialog'
import { InfoDialog, type InfoKey } from '@/components/dialogs/info-dialog'
import { useSheet } from '@/context/sheet'
import { OfflineBanner } from '@/components/offline-banner'
import { InstallDialog } from '@/components/dialogs/install-dialog'

export default function App() {
  const { mobile } = useSheet()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false) // desktop only
  const [sheetLift, setSheetLift] = useState(0) // px the mobile sheet covers; insets the map
  // The "Convert coordinates" app shortcut (see the manifest in vite.config.ts) opens with ?action=convert.
  const [convertOpen, setConvertOpen] = useState(() => new URLSearchParams(location.search).get('action') === 'convert')
  const [installOpen, setInstallOpen] = useState(false)
  const [storageOpen, setStorageOpen] = useState(false)
  const [info, setInfo] = useState<InfoKey | null>(null)

  // Drop the shortcut's query once read, so that a reload does not reopen the dialog.
  useEffect(() => {
    if (location.search) history.replaceState(null, '', location.pathname + location.hash)
  }, [])

  return (
    <div className="flex h-full flex-col overflow-hidden pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <header className="backdrop-glass z-20 grid h-[calc(52px+env(safe-area-inset-top))] shrink-0 pt-[env(safe-area-inset-top)] grid-cols-[1fr_auto_1fr] items-center border-b bg-bar px-3.5 max-[359px]:px-1.5">
        <div>
          {!mobile && (
            <Button
              variant="toolbar"
              className="w-[34px] px-0 text-muted"
              title="Toggle sidebar"
              aria-label="Toggle sidebar"
              aria-expanded={!sidebarCollapsed}
              aria-controls="sidebar"
              onClick={() => setSidebarCollapsed((c) => !c)}
            >
              <PanelLeft size={18} />
            </Button>
          )}
        </div>
        <h1 className="m-0 whitespace-nowrap text-[15px] font-semibold tracking-[-0.02em]">Digipin Manager</h1>
        <div className="flex items-center justify-end">
          <AppMenu
            onConvert={() => setConvertOpen(true)}
            onStorage={() => setStorageOpen(true)}
            onInstallHelp={() => setInstallOpen(true)}
            onInfo={setInfo}
          />
        </div>
      </header>
      <OfflineBanner />
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {!mobile && <Sidebar collapsed={sidebarCollapsed} />}
        <main className="relative min-w-0 flex-1">
          <MapView bottomInset={mobile ? sheetLift : 0} />
        </main>
        {mobile && <MobileSheet onLiftChange={setSheetLift} />}
      </div>
      <StorageNotice requested={storageOpen} onClose={() => setStorageOpen(false)} />
      <ConvertDialog open={convertOpen} onOpenChange={setConvertOpen} />
      <InfoDialog which={info} onClose={() => setInfo(null)} />
      <InstallDialog open={installOpen} onOpenChange={setInstallOpen} />
    </div>
  )
}
