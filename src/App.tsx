import { useState, type CSSProperties } from 'react'
import { MapPinned, PanelLeft } from 'lucide-react'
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
  const [sheetLift, setSheetLift] = useState(0) // px the mobile sheet covers; lifts map controls
  const [convertOpen, setConvertOpen] = useState(false)
  const [info, setInfo] = useState<InfoKey | null>(null)

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex h-14 min-h-14 items-center justify-between gap-2 border-b px-4">
        {mobile ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-fg text-bg">
              <MapPinned size={16} />
            </div>
            <span className="truncate text-sm font-semibold">Digipin Manager</span>
          </div>
        ) : (
          <Button
            variant="icon"
            className="text-muted"
            title="Toggle sidebar"
            aria-label="Toggle sidebar"
            aria-expanded={!sidebarCollapsed}
            aria-controls="sidebar"
            onClick={() => setSidebarCollapsed((c) => !c)}
          >
            <PanelLeft size={16} />
          </Button>
        )}
        <div className="flex shrink-0 items-center gap-2.5">
          <StorageNotice />
          <AppMenu onConvert={() => setConvertOpen(true)} onInfo={setInfo} />
        </div>
      </header>
      <div className="relative flex min-h-0 flex-1 overflow-hidden" style={{ '--sheet-lift': `${mobile ? sheetLift : 0}px` } as CSSProperties}>
        {!mobile && <Sidebar collapsed={sidebarCollapsed} />}
        <main className="relative min-w-0 flex-1">
          <MapView />
        </main>
        {mobile && <MobileSheet onLiftChange={setSheetLift} />}
      </div>
      <ConvertDialog open={convertOpen} onOpenChange={setConvertOpen} />
      <InfoDialog which={info} onClose={() => setInfo(null)} />
    </div>
  )
}
