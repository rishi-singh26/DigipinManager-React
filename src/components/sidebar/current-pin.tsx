import { useState } from 'react'
import { MapPin, QrCode, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/modal'
import { MenuItem } from '@/components/ui/menu'
import { QrDialog } from '@/components/dialogs/qr-dialog'
import { CopyMenu, MoreMenu } from './pin-menus'
import { usePins } from '@/context/pins'
import { useSelection } from '@/context/selection'
import { useToast } from '@/context/toast'
import { formatCoords } from '@/lib/geo'

export function CurrentPin() {
  const { selection } = useSelection()
  const { pins, add, remove, toggleFavourite } = usePins()
  const toast = useToast()
  const [qrOpen, setQrOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!selection) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border bg-bg2 px-4 py-6 text-center text-[12px] leading-relaxed text-dim">
        <MapPin size={20} />
        Tap the map, or search, to get a DIGIPIN.
      </div>
    )
  }

  const { digipin, address, addressStatus, latitude, longitude } = selection
  const saved = pins.find((p) => p.id === digipin)

  const save = async () => {
    try {
      const res = await add({ id: digipin, address, latitude, longitude })
      toast.show(res === 'added' ? 'Pin saved' : 'Already saved')
    } catch {
      toast.show('Could not save the pin', 'error')
    }
  }
  const toggleFav = async () => {
    try {
      await toggleFavourite(digipin)
    } catch {
      toast.show('Could not update the pin', 'error')
    }
  }
  const doRemove = async () => {
    try {
      await remove(digipin)
      toast.show('Pin removed')
    } catch {
      toast.show('Could not remove the pin', 'error')
    }
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border bg-bg2 p-3.5">
      <div className="break-all font-mono text-[17px] font-semibold tracking-wide" data-testid="selected-code">
        {digipin}
      </div>
      <div className="h-px bg-line" />
      <div className="text-[12px] leading-snug text-muted">
        {addressStatus === 'loading' && 'Looking up address…'}
        {addressStatus === 'unavailable' && 'Address unavailable for this spot'}
        {addressStatus === 'ready' && address}
      </div>
      <div className="text-[12px] text-muted">
        Coordinates: <b className="font-medium text-fg">{formatCoords(latitude, longitude)}</b>
      </div>
      <div className="flex gap-2">
        <CopyMenu digipin={digipin} address={address} latitude={latitude} longitude={longitude} />
        <Button variant="icon" title="QR code" aria-label="Show QR code" onClick={() => setQrOpen(true)}>
          <QrCode size={15} />
        </Button>
        <Button
          variant="icon"
          title={saved ? 'Remove from saved' : 'Save pin'}
          aria-label={saved ? 'Remove from saved' : 'Save pin'}
          aria-pressed={!!saved}
          disabled={!saved && addressStatus === 'loading'}
          className={saved ? 'bg-accent-dim' : undefined}
          onClick={saved ? () => setConfirmOpen(true) : save}
        >
          <Star size={15} fill={saved ? 'currentColor' : 'none'} />
        </Button>
        <MoreMenu latitude={latitude} longitude={longitude}>
          {saved && (
            <>
              <MenuItem onSelect={toggleFav}>{saved.favourite ? 'Unmark favourite' : 'Mark as favourite'}</MenuItem>
              <MenuItem danger onSelect={() => setConfirmOpen(true)}>
                Remove from saved
              </MenuItem>
            </>
          )}
        </MoreMenu>
      </div>
      <QrDialog pin={digipin} open={qrOpen} onOpenChange={setQrOpen} />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Remove saved Digipin"
        description={`Remove ${digipin} from your saved Digipins? You can save it again from the map.`}
        confirmText="Remove"
        onConfirm={doRemove}
      />
    </div>
  )
}
