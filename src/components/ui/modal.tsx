import type { ReactNode } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { cn } from '@/lib/cn'
import { Button } from './button'

const overlay = 'anim-fade fixed inset-0 z-[3000] bg-black/40 backdrop-blur-[6px]'
const panel =
  'anim-pop fixed left-1/2 top-1/2 z-[3001] max-h-[85dvh] w-[420px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[22px] bg-sheet p-8 text-fg shadow-float'
const titleCls = 'mb-2.5 text-2xl font-semibold leading-tight tracking-[-0.025em]'
const bodyCls =
  'space-y-3 text-[15px] leading-[1.45] text-muted [&_a]:text-accent [&_a:hover]:underline [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-[18px]'

interface ModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** Keep the title for screen readers only. */
  hideTitle?: boolean
  /** Visible body text; also used as the accessible description. */
  children: ReactNode
  footer?: ReactNode
  className?: string
}

export function Modal({ open, onOpenChange, title, hideTitle, children, footer, className }: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={overlay} />
        <Dialog.Content className={cn(panel, className)} aria-describedby={undefined}>
          <Dialog.Title className={hideTitle ? 'sr-only' : titleCls}>{title}</Dialog.Title>
          <div className={bodyCls}>{children}</div>
          {footer && <div className="mt-[26px] flex flex-col gap-2.5">{footer}</div>}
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
        <AlertDialog.Content className={cn(panel, 'w-[380px]')}>
          <AlertDialog.Title className={titleCls}>{title}</AlertDialog.Title>
          <AlertDialog.Description className={bodyCls}>{description}</AlertDialog.Description>
          <div className="mt-[26px] grid grid-cols-2 gap-2.5">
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
