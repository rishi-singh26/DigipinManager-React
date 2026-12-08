import { Modal, ModalClose } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'

/** iOS and iPadOS have no install prompt, so explain the Share menu route. */
export function InstallDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title="Install Digipin Manager"
      footer={
        <ModalClose asChild>
          <Button variant="primary">Done</Button>
        </ModalClose>
      }
    >
      <ul>
        <li>Tap the Share button in your browser.</li>
        <li>Choose "Add to Home Screen", then tap Add.</li>
      </ul>
      <p>The installed app may keep its own storage. Export your pinned locations here first, then import them there.</p>
    </Modal>
  )
}
