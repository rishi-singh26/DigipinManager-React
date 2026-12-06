import type { ComponentPropsWithoutRef } from 'react'
import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { cn } from '@/lib/cn'

export const Menu = Dropdown.Root
export const MenuTrigger = Dropdown.Trigger

export function MenuContent({ className, align = 'end', sideOffset = 6, ...props }: ComponentPropsWithoutRef<typeof Dropdown.Content>) {
  return (
    <Dropdown.Portal>
      <Dropdown.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          'anim-pop z-[2500] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[170px] overflow-y-auto rounded-lg border bg-bg2 p-1.5 text-fg shadow-lg',
          className,
        )}
        {...props}
      />
    </Dropdown.Portal>
  )
}

export function MenuItem({ className, danger, ...props }: ComponentPropsWithoutRef<typeof Dropdown.Item> & { danger?: boolean }) {
  return (
    <Dropdown.Item
      className={cn(
        'flex cursor-pointer select-none items-center gap-2 rounded-sm px-2.5 py-2 text-[12.5px] outline-none transition-colors data-[highlighted]:bg-bg3 data-[highlighted]:text-fg',
        danger ? 'text-danger' : 'text-muted',
        className,
      )}
      {...props}
    />
  )
}

export function MenuLabel({ className, ...props }: ComponentPropsWithoutRef<typeof Dropdown.Label>) {
  return (
    <Dropdown.Label className={cn('px-2.5 pb-1 pt-1.5 text-[9.5px] uppercase tracking-[0.1em] text-dim', className)} {...props} />
  )
}

export function MenuSeparator() {
  return <Dropdown.Separator className="mx-1 my-1.5 h-px bg-line" />
}
