import { useState } from 'react'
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

export default function App() {
  const { mobile } = useSheet()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false) // desktop only
  const [sheetLift, setSheetLift] = useState(0) // px the mobile sheet covers; insets the map
  const [convertOpen, setConvertOpen] = useState(false)
  const [storageOpen, setStorageOpen] = useState(false)
  const [info, setInfo] = useState<InfoKey | null>(null)

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="backdrop-glass z-20 grid h-[52px] min-h-[52px] grid-cols-[1fr_auto_1fr] items-center border-b bg-bar px-3.5 max-[359px]:px-1.5">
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
          <AppMenu onConvert={() => setConvertOpen(true)} onStorage={() => setStorageOpen(true)} onInfo={setInfo} />
        </div>
      </header>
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
    </div>
  )
}
