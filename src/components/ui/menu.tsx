import type { ComponentPropsWithoutRef } from 'react'
import * as Dropdown from '@radix-ui/react-dropdown-menu'
import { Check } from 'lucide-react'
import { cn } from '@/lib/cn'

export const Menu = Dropdown.Root
export const MenuTrigger = Dropdown.Trigger
export const MenuRadioGroup = Dropdown.RadioGroup

const item =
  'flex h-[34px] cursor-pointer select-none items-center justify-between gap-2 rounded-lg px-2.5 text-[13px] outline-none transition-colors data-[highlighted]:bg-fill data-[disabled]:cursor-default data-[disabled]:opacity-50'

export function MenuContent({ className, align = 'end', sideOffset = 6, ...props }: ComponentPropsWithoutRef<typeof Dropdown.Content>) {
  return (
    <Dropdown.Portal>
      <Dropdown.Content
        align={align}
        sideOffset={sideOffset}
        collisionPadding={8}
        className={cn(
          'anim-pop backdrop-glass z-[2500] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-[190px] overflow-y-auto rounded-[14px] border bg-glass p-1.5 text-fg shadow-float',
          className,
        )}
        {...props}
      />
    </Dropdown.Portal>
  )
}

export function MenuItem({ className, danger, ...props }: ComponentPropsWithoutRef<typeof Dropdown.Item> & { danger?: boolean }) {
  return <Dropdown.Item className={cn(item, danger && 'text-danger', className)} {...props} />
}

export function MenuRadioItem({ children, ...props }: ComponentPropsWithoutRef<typeof Dropdown.RadioItem>) {
  return (
    <Dropdown.RadioItem className={item} {...props}>
      <span>{children}</span>
      <Dropdown.ItemIndicator>
        <Check size={14} strokeWidth={2.4} className="text-accent" />
      </Dropdown.ItemIndicator>
    </Dropdown.RadioItem>
  )
}

export function MenuLabel({ className, ...props }: ComponentPropsWithoutRef<typeof Dropdown.Label>) {
  return <Dropdown.Label className={cn('px-2.5 pb-1 pt-1.5 text-[11px] font-semibold text-muted', className)} {...props} />
}

export function MenuSeparator() {
  return <Dropdown.Separator className="mx-2 my-1.5 h-px bg-line" />
}
