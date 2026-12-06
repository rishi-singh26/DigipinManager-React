import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'accent' | 'danger' | 'icon' | 'text'

const variants: Record<Variant, string> = {
  primary: 'h-9 px-4 rounded-sm bg-fg border border-fg text-bg font-semibold text-[12.5px]',
  secondary: 'h-9 px-4 rounded-sm bg-bg border text-fg text-[12.5px] hover:bg-bg3',
  accent: 'h-9 px-4 rounded-sm bg-accent border border-accent text-white font-semibold text-[12.5px] hover:bg-accent-light',
  danger: 'h-9 px-4 rounded-sm bg-danger border border-danger text-white font-semibold text-[12.5px] hover:opacity-90',
  icon: 'size-9 inline-flex items-center justify-center rounded-sm bg-bg border text-accent transition-colors hover:bg-bg3 hover:border-line-hover',
  text: 'h-[34px] px-3.5 rounded-sm bg-bg2 border text-muted text-[12px] hover:bg-bg3 hover:text-fg transition-colors',
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'secondary', className, type = 'button', ...props },
  ref,
) {
  return <button ref={ref} type={type} className={cn(variants[variant], className)} {...props} />
})
