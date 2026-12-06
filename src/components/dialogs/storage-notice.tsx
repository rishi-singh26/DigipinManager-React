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
      <Button variant="text" onClick={() => setOpen(true)}>
        Storage Notice
      </Button>
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        title="About your data storage"
        footer={
          <>
            <ModalClose asChild>
              <Button variant="secondary">Close</Button>
            </ModalClose>
            <ModalClose asChild>
              <Button variant="primary">Understood</Button>
            </ModalClose>
          </>
        }
      >
        <p>Your Digipins are stored locally in your browser. This is generally persistent, but keep in mind:</p>
        <ul>
          <li>If you clear your browser data, your saved Digipins will be deleted.</li>
          <li>The browser or operating system may automatically delete site data if the device is low on storage.</li>
        </ul>
        <p>To avoid data loss, we recommend taking a backup regularly using the Export feature.</p>
      </Modal>
    </>
  )
}
