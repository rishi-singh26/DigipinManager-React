import type { ReactNode } from 'react'
import { Copy, Ellipsis, ExternalLink } from 'lucide-react'
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { Button } from '@/components/ui/button'
import { useClipboard } from '@/hooks/use-clipboard'
import { appleMapsUrl, formatCoords, googleMapsUrl, osmUrl } from '@/lib/geo'

interface Point {
  digipin: string
  address: string
  latitude: number
  longitude: number
}

export function CopyMenu({ digipin, address, latitude, longitude }: Point) {
  const copy = useClipboard()
  const coords = formatCoords(latitude, longitude)
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button variant="icon" title="Copy" aria-label="Copy options">
          <Copy size={15} />
        </Button>
      </MenuTrigger>
      <MenuContent>
        <MenuItem onSelect={() => copy(digipin, 'DIGIPIN copied')}>Copy DIGIPIN</MenuItem>
        <MenuItem onSelect={() => copy(coords, 'Coordinates copied')}>Copy Coordinates</MenuItem>
        <MenuItem disabled={!address} onSelect={() => copy(address, 'Address copied')}>
          Copy Address
        </MenuItem>
        <MenuSeparator />
        <MenuItem
          onSelect={() =>
            copy([`DIGIPIN: ${digipin}`, address && `Address: ${address}`, `Coordinates: ${coords}`].filter(Boolean).join('\n'), 'Copied all details')
          }
        >
          Copy All Three
        </MenuItem>
      </MenuContent>
    </Menu>
  )
}

const open = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')

/** "More" menu: external map links, plus any extra items (favourite/remove) supplied by the caller. */
export function MoreMenu({ latitude, longitude, children }: { latitude: number; longitude: number; children?: ReactNode }) {
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button variant="icon" title="More actions" aria-label="More actions" className="text-muted">
          <Ellipsis size={16} />
        </Button>
      </MenuTrigger>
      <MenuContent>
        <MenuItem onSelect={() => open(osmUrl(latitude, longitude))}>
          <ExternalLink size={14} /> Open in OpenStreetMap
        </MenuItem>
        <MenuItem onSelect={() => open(googleMapsUrl(latitude, longitude))}>
          <ExternalLink size={14} /> Open in Google Maps
        </MenuItem>
        <MenuItem onSelect={() => open(appleMapsUrl(latitude, longitude))}>
          <ExternalLink size={14} /> Open in Apple Maps
        </MenuItem>
        {children && (
          <>
            <MenuSeparator />
            {children}
          </>
        )}
      </MenuContent>
    </Menu>
  )
}
