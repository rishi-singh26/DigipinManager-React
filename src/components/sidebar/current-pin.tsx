import { forwardRef, useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react'
import { Check, Copy, Ellipsis, MapPin, Pin, QrCode } from 'lucide-react'
import { ConfirmDialog } from '@/components/ui/modal'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { QrDialog } from '@/components/dialogs/qr-dialog'
import { usePins } from '@/context/pins'
import { useSelection } from '@/context/selection'
import { useSheet } from '@/context/sheet'
import { useToast } from '@/context/toast'
import { useClipboard } from '@/hooks/use-clipboard'
import { cn } from '@/lib/cn'
import { formatIsoRelative } from '@/lib/date'
import { appleMapsUrl, formatCoords, googleMapsUrl, osmUrl } from '@/lib/geo'

const COPIED_MS = 1400
const openUrl = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')

/** One of the four tiles under the code: icon over a short label. */
const Action = forwardRef<HTMLButtonElement, ButtonHTMLAttributes<HTMLButtonElement>>(function Action({ className, ...props }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      className={cn(
        'flex h-[52px] w-full flex-col items-center justify-center gap-[5px] rounded-xl bg-fill text-[11px] text-accent enabled:hover:brightness-95 md:h-[58px] short:h-[46px] short:gap-0.5',
        className,
      )}
      {...props}
    />
  )
})

export function CurrentPin() {
  const { selection } = useSelection()
  const { pins, add, remove, toggleFavourite } = usePins()
  const { mobile } = useSheet()
  const toast = useToast()
  const copy = useClipboard()
  const [qrOpen, setQrOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [copied, setCopied] = useState<string | null>(null) // the DIGIPIN just copied
  const copyTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => clearTimeout(copyTimer.current), [])

  if (!selection) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-[18px] bg-card px-[18px] py-7 text-center leading-normal text-muted shadow-ring">
        <MapPin size={20} />
        Click the map, or search, to get a DIGIPIN.
      </div>
    )
  }

  const { digipin, address, addressStatus, latitude, longitude } = selection
  const coords = formatCoords(latitude, longitude)
  const saved = pins.find((p) => p.id === digipin)
  const looking = addressStatus === 'loading'
  const point = { id: digipin, address, latitude, longitude }

  const copyPin = async () => {
    await copy(digipin, 'DIGIPIN copied')
    setCopied(digipin)
    clearTimeout(copyTimer.current)
    copyTimer.current = window.setTimeout(() => setCopied(null), COPIED_MS)
  }
  const save = async () => {
    try {
      const res = await add(point)
      toast.show(res === 'added' ? 'Pin saved' : 'Already pinned')
    } catch {
      toast.show('Could not save the pin', 'error')
    }
  }
  const toggleFav = async () => {
    try {
      if (!saved) await add(point) // only pinned places can be favourites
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
    <div className="flex flex-col gap-3 rounded-[18px] bg-card p-3.5 shadow-ring md:gap-4 md:p-[18px] short:gap-2 short:p-3">
      <div>
        <div className="mb-1 text-xs text-muted short:hidden">DIGIPIN</div>
        <div className="break-all font-mono text-2xl font-semibold leading-[1.15]" data-testid="selected-code">
          {digipin}
        </div>
        <div className="mt-1.5 text-[13px] tabular-nums text-muted">{coords}</div>
        {/* One line on mobile so the sheet's peek stays short; the full text is available from "Copy address". */}
        <div className={cn('mt-1.5 text-xs leading-snug text-muted', mobile && 'truncate')} title={address || undefined}>
          {looking && 'Looking up address…'}
          {addressStatus === 'unavailable' && 'Address unavailable for this spot'}
          {addressStatus === 'ready' && address}
        </div>
        {saved && !mobile && <div className="mt-1.5 text-[11px] text-muted">Pinned {formatIsoRelative(saved.createdAt)}</div>}
      </div>
      <div className="grid grid-cols-4 gap-2">
        <Action onClick={copyPin}>
          {copied === digipin ? <Check size={17} /> : <Copy size={17} />}
          {copied === digipin ? 'Copied' : 'Copy'}
        </Action>
        <Action onClick={() => setQrOpen(true)}>
          <QrCode size={17} />
          QR code
        </Action>
        <Action
          aria-pressed={!!saved}
          disabled={!saved && looking}
          className={saved ? 'bg-sel' : undefined}
          onClick={saved ? () => setConfirmOpen(true) : save}
        >
          <Pin size={17} fill={saved ? 'currentColor' : 'none'} />
          {saved ? 'Pinned' : 'Pin'}
        </Action>
        <Menu>
          <MenuTrigger asChild>
            <Action aria-label="More actions">
              <Ellipsis size={17} />
              More
            </Action>
          </MenuTrigger>
          <MenuContent>
            <MenuItem disabled={!saved && looking} onSelect={toggleFav}>
              {saved?.favourite ? 'Remove favourite' : 'Add to favourites'}
            </MenuItem>
            <MenuSeparator />
            <MenuItem onSelect={() => copy(coords, 'Coordinates copied')}>Copy coordinates</MenuItem>
            <MenuItem disabled={!address} onSelect={() => copy(address, 'Address copied')}>
              Copy address
            </MenuItem>
            <MenuItem
              onSelect={() =>
                copy([`DIGIPIN: ${digipin}`, address && `Address: ${address}`, `Coordinates: ${coords}`].filter(Boolean).join('\n'), 'Copied all details')
              }
            >
              Copy all details
            </MenuItem>
            <MenuSeparator />
            <MenuItem onSelect={() => openUrl(osmUrl(latitude, longitude))}>Open in OpenStreetMap</MenuItem>
            <MenuItem onSelect={() => openUrl(googleMapsUrl(latitude, longitude))}>Open in Google Maps</MenuItem>
            <MenuItem onSelect={() => openUrl(appleMapsUrl(latitude, longitude))}>Open in Apple Maps</MenuItem>
            {saved && (
              <>
                <MenuSeparator />
                <MenuItem danger onSelect={() => setConfirmOpen(true)}>
                  Unpin
                </MenuItem>
              </>
            )}
          </MenuContent>
        </Menu>
      </div>
      <QrDialog pin={digipin} open={qrOpen} onOpenChange={setQrOpen} />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Unpin this location?"
        description={`${digipin} will be removed from your pinned locations. You can pin it again from the map.`}
        confirmText="Unpin"
        onConfirm={doRemove}
      />
    </div>
  )
}
