import { useState } from 'react'
import { Modal, ModalClose } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'

const KEY = 'digipin-storage-notice-shown'

/** Auto-opens once per browser, then stays reachable from the top bar. */
export function StorageNotice() {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(KEY) !== 'true'
    } catch {
      return true
    }
  })

  const onOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      try {
        localStorage.setItem(KEY, 'true')
      } catch {
        /* ignore */
      }
    }
  }

  return (
    <>
      <Button variant="toolbar" className="text-accent max-[359px]:px-1.5" onClick={() => setOpen(true)}>
        Storage
      </Button>
      <Modal
        open={open}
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
    </>
  )
}
