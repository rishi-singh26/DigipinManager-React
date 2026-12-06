import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { cn } from '@/lib/cn'
import { Button } from './button'

const overlay = 'anim-fade fixed inset-0 z-[3000] bg-black/45'
const panel =
  'anim-pop fixed left-1/2 top-1/2 z-[3001] max-h-[85vh] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-bg2 p-6 text-fg shadow-xl'
const titleCls = 'mb-3 text-[1.4rem] font-semibold tracking-tight'
const bodyCls = 'space-y-2.5 text-[12.5px] leading-7 text-muted [&_a]:text-accent [&_a:hover]:text-accent-light [&_ul]:list-disc [&_ul]:pl-[18px] [&_ul]:leading-8'

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Visible body text; also used as the accessible description. */
  children: ReactNode
  footer?: ReactNode
  width?: string
}

export function Modal({ open, onOpenChange, title, children, footer, width = 'max-w-[460px]' }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlay} />
        <Dialog.Content className={cn(panel, width)} aria-describedby={undefined}>
          <Dialog.Title className={titleCls}>{title}</Dialog.Title>
          <div className={bodyCls}>{children}</div>
          {footer && <div className="mt-4 flex justify-end gap-2.5">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export const ModalClose = Dialog.Close

interface ConfirmProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmText?: string
  onConfirm: () => void
}

export function ConfirmDialog({ open, onOpenChange, title, description, confirmText = 'Delete', onConfirm }: ConfirmProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={overlay} />
        <AlertDialog.Content className={cn(panel, 'max-w-[380px]')}>
          <AlertDialog.Title className={titleCls}>{title}</AlertDialog.Title>
          <AlertDialog.Description className={bodyCls}>{description}</AlertDialog.Description>
          <div className="mt-4 flex justify-end gap-2.5">
            <AlertDialog.Cancel asChild>
              <Button variant="secondary">Cancel</Button>
            </AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <Button variant="danger" onClick={onConfirm}>
                {confirmText}
              </Button>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
