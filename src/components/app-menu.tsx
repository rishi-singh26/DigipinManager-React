import { useRef } from 'react'
import {
  BookOpenText, CircleHelp, ClipboardList, Code, Download, Ellipsis, Handshake, HardDrive, MessageSquareText,
  MonitorDown, Moon, RefreshCcw, Scale, Share, ShieldUser, Sun, SunMoon,
} from 'lucide-react'
import { Menu, MenuContent, MenuItem, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from '@/components/ui/menu'
import { Button } from '@/components/ui/button'
import { LICENSE_URL, REPO_URL, type InfoKey } from '@/components/dialogs/info-dialog'
import { useTheme, type Theme } from '@/context/theme'
import { usePins } from '@/context/pins'
import { useToast } from '@/context/toast'
import { isoDay } from '@/lib/date'
import { promptInstall, useInstallMode } from '@/lib/install'

interface Props {
  onConvert: () => void
  onStorage: () => void
  /** For browsers that can only install by hand. */
  onInstallHelp: () => void
  onInfo: (key: InfoKey) => void
}

const THEMES: Array<{ id: Theme; label: string; Icon: typeof Sun }> = [
  { id: 'light', label: 'Light', Icon: Sun },
  { id: 'dark', label: 'Dark', Icon: Moon },
  { id: 'system', label: 'System', Icon: SunMoon },
]

const MAX_IMPORT_BYTES = 5 * 1024 * 1024

export function AppMenu({ onConvert, onStorage, onInstallHelp, onInfo }: Props) {
  const installMode = useInstallMode()
  const { theme, setTheme } = useTheme()
  const { pins, importJson } = usePins()
  const toast = useToast()
  const fileInput = useRef<HTMLInputElement>(null)

  const exportPins = () => {
    if (pins.length === 0) return toast.show('There are no pinned locations to export yet', 'error')
    const blob = new Blob([JSON.stringify(pins, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `digipins-${isoDay()}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast.show(`Exported ${pins.length} digipin${pins.length === 1 ? '' : 's'}`)
  }

  const onFile = async (file: File | undefined) => {
    if (!file) return
    if (file.size > MAX_IMPORT_BYTES) return toast.show('That file is too large to be a Digipin export', 'error')
    try {
      const summary = await importJson(JSON.parse(await file.text()))
      const parts = [`${summary.added} added`]
      if (summary.updated) parts.push(`${summary.updated} updated`)
      if (summary.unchanged) parts.push(`${summary.unchanged} unchanged`)
      if (summary.skipped) parts.push(`${summary.skipped} skipped`)
      toast.show(`Import complete: ${parts.join(', ')}`)
    } catch (e) {
      toast.show(e instanceof SyntaxError ? 'That file is not valid JSON' : e instanceof Error ? e.message : 'Import failed', 'error')
    }
  }

  const link = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')

  return (
    <>
      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        hidden
        onChange={(e) => {
          void onFile(e.target.files?.[0])
          e.target.value = '' // allow re-importing the same file
        }}
      />
      <Menu>
        <MenuTrigger asChild>
          <Button variant="toolbar" title="More" aria-label="More options" className="w-[34px] px-0 text-muted">
            <Ellipsis size={20} />
          </Button>
        </MenuTrigger>
        <MenuContent className="w-[264px]">
          <MenuLabel>Appearance</MenuLabel>
          <MenuRadioGroup value={theme} onValueChange={(v) => setTheme(v as Theme)}>
            {THEMES.map(({ id, label, Icon }) => (
              <MenuRadioItem key={id} value={id}>
                <Icon size={14} /> {label}
              </MenuRadioItem>
            ))}
          </MenuRadioGroup>
          <MenuSeparator />
          <MenuItem onSelect={onConvert}><RefreshCcw size={14} /> Convert coordinates…</MenuItem>
          <MenuItem onSelect={exportPins}><Share size={14} /> Export pinned locations</MenuItem>
          <MenuItem onSelect={() => fileInput.current?.click()}><Download size={14} /> Import pinned locations…</MenuItem>
          <MenuItem onSelect={onStorage}><HardDrive size={14} /> Data storage</MenuItem>
          {installMode && (
            <MenuItem onSelect={installMode === 'prompt' ? () => void promptInstall() : onInstallHelp}>
              <MonitorDown size={14} /> Install app…
            </MenuItem>
          )}
          <MenuSeparator />
          <MenuItem onSelect={() => onInfo('how')}><CircleHelp size={14} /> How DIGIPIN works</MenuItem>
          <MenuItem onSelect={() => onInfo('learn')}><BookOpenText size={14} /> Learn more</MenuItem>
          <MenuItem onSelect={() => onInfo('help')}><MessageSquareText size={14} /> Help, feedback and support</MenuItem>
          <MenuSeparator />
          <MenuItem onSelect={() => onInfo('privacy')}><ShieldUser size={14} /> Privacy Policy</MenuItem>
          <MenuItem onSelect={() => onInfo('terms')}><Handshake size={14} /> Terms of Service</MenuItem>
          <MenuItem onSelect={() => onInfo('ack')}><ClipboardList size={14} /> Acknowledgements</MenuItem>
          <MenuSeparator />
          <MenuItem onSelect={() => link(REPO_URL)}><Code size={14} /> Open source code</MenuItem>
          <MenuItem onSelect={() => link(LICENSE_URL)}><Scale size={14} /> MIT License</MenuItem>
        </MenuContent>
      </Menu>
    </>
  )
}
