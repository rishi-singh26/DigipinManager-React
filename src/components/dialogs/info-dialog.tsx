import type { ReactNode } from 'react'
import { Modal, ModalClose } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'

export type InfoKey = 'how' | 'learn' | 'privacy' | 'terms' | 'ack' | 'help'

export const REPO_URL = 'https://github.com/rishi-singh26/DigipinManager-React'
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
export const ISSUES_URL = `${REPO_URL}/issues`
const SPEC_URL = 'https://github.com/INDIAPOST-gov/digipin'

const ext = (href: string, text: string) => (
  <a href={href} target="_blank" rel="noopener noreferrer">
    {text}
  </a>
)

const code = 'rounded-xs bg-bg4 px-1.5 py-px font-mono text-[12px] text-fg'

const CONTENT: Record<InfoKey, { title: string; body: ReactNode; wide?: boolean }> = {
  how: {
    title: 'How DIGIPIN works',
    wide: true,
    body: (
      <>
        <p>
          DIGIPIN divides India's territory into uniform 4m × 4m grid units. Each unit gets a unique 10-character alphanumeric code
          derived directly from its latitude and longitude, built from the 16 characters{' '}
          <code className={code}>2 3 4 5 6 7 8 9 C J K L M P F T</code>.
        </p>
        <p>
          The code is computed by splitting the coverage area into a 4×4 grid ten times over, each character picking one cell, so a
          DIGIPIN can be calculated and decoded entirely offline.
        </p>
        <p>
          It does not replace the existing PIN code — the two systems coexist, with DIGIPIN adding a precise, offline-computable
          location layer.
        </p>
      </>
    ),
  },
  learn: {
    title: 'Learn more',
    body: (
      <>
        <p>
          DIGIPIN is a geo-coded addressing system developed by India Post. The algorithm and reference implementations are published
          openly: {ext(SPEC_URL, 'github.com/INDIAPOST-gov/digipin')}.
        </p>
        <p>
          This app is open source — browse the code or report a problem at {ext(REPO_URL, 'DigipinManager-React')}.
        </p>
      </>
    ),
  },
  privacy: {
    title: 'Privacy Policy',
    body: (
      <>
        <p>Digipin Manager has no account system and no server of its own. Your saved Digipins live only in your browser (IndexedDB) and are never uploaded by this app.</p>
        <p>To work, the app talks to two free third-party services directly from your browser:</p>
        <ul>
          <li>Map tiles from OpenStreetMap. They see the map area you view, plus your IP address.</li>
          <li>Address lookups and place searches go to OpenStreetMap Nominatim. They receive the coordinates you click on, or the text you search for.</li>
        </ul>
        <p>Your theme choice and whether you have seen the storage notice are kept in localStorage. No analytics or advertising trackers are used.</p>
      </>
    ),
  },
  terms: {
    title: 'Terms of Service',
    body: (
      <>
        <p>Digipin Manager is provided free of charge and "as is", without warranties of any kind, under the MIT License.</p>
        <ul>
          <li>Addresses and map data come from OpenStreetMap contributors and may be incomplete or inaccurate. Verify any location before relying on it.</li>
          <li>Saved data lives in your browser and can be lost if browser data is cleared. Use Export to keep backups.</li>
          <li>Please respect the usage policies of the map and geocoding services this app uses. Do not use it for bulk or automated lookups.</li>
        </ul>
      </>
    ),
  },
  ack: {
    title: 'Acknowledgements',
    body: (
      <>
        <p>This app is built on the work of many open projects:</p>
        <ul>
          <li>{ext(SPEC_URL, 'DIGIPIN')} — India Post's grid addressing algorithm.</li>
          <li>{ext('https://www.openstreetmap.org/copyright', 'OpenStreetMap')} contributors — map data, tiles and Nominatim geocoding (ODbL).</li>
          <li>{ext('https://leafletjs.com', 'Leaflet')} and React Leaflet — interactive maps.</li>
          <li>{ext('https://www.radix-ui.com', 'Radix UI')}, {ext('https://lucide.dev', 'Lucide')}, {ext('https://tailwindcss.com', 'Tailwind CSS')}, react-qr-code.</li>
        </ul>
      </>
    ),
  },
  help: {
    title: 'Help, feedback and support',
    body: (
      <>
        <ul>
          <li>Click anywhere on the map to get its DIGIPIN, then save it with the pin button.</li>
          <li>Type a DIGIPIN, a "lat, lng" pair, or a place name in the search box and press Enter to jump there; while typing, saved pins are filtered.</li>
          <li>Use Export regularly to back up your saved pins, and Import to restore them.</li>
        </ul>
        <p>Found a bug or have an idea? {ext(ISSUES_URL, 'Open an issue on GitHub')}.</p>
      </>
    ),
  },
}

export function InfoDialog({ which, onClose }: { which: InfoKey | null; onClose: () => void }) {
  // Keep last content mounted during the close so the dialog does not go blank mid-animation.
  const entry = which ? CONTENT[which] : null
  return (
    <Modal
      open={entry !== null}
      onOpenChange={(o) => !o && onClose()}
      title={entry?.title ?? ''}
      width={entry?.wide ? 'max-w-[480px]' : undefined}
      footer={
        <ModalClose asChild>
          <Button variant="primary">Got it</Button>
        </ModalClose>
      }
    >
      {entry?.body}
    </Modal>
  )
}
