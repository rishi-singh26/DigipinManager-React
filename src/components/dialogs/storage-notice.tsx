import { useState } from 'react'
import { Modal, ModalClose } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'

const KEY = 'digipin-storage-notice-shown'

interface Props {
  /** Opened from the menu. */
  requested: boolean
  onClose: () => void
}

/** Auto-opens once per browser, then stays reachable from the menu. */
export function StorageNotice({ requested, onClose }: Props) {
  const [firstRun, setFirstRun] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== 'true'
    } catch {
      return true
    }
  })

  const onOpenChange = (next: boolean) => {
    if (next) return
    setFirstRun(false)
    onClose()
    try {
      localStorage.setItem(KEY, 'true')
    } catch {
      /* ignore */
    }
  }

  return (
    <Modal
      open={firstRun || requested}
      onOpenChange={onOpenChange}
      title="Your data stays on this device"
      footer={
        <ModalClose asChild>
          <Button variant="primary">Done</Button>
        </ModalClose>
      }
    >
      <p>Digipins are saved in your browser. Clearing browser data, or low device storage, can delete them.</p>
      <p>Export your pinned locations regularly to keep a backup.</p>
    </Modal>
  )
}
