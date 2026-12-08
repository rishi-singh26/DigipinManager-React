import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type Variant = 'primary' | 'secondary' | 'danger' | 'toolbar' | 'icon'

const pill = 'inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-5 text-[15px] transition-[background-color,filter]'

const variants: Record<Variant, string> = {
  primary: cn(pill, 'bg-btn text-white enabled:hover:bg-btn-hover'),
  secondary: cn(pill, 'bg-fill text-accent enabled:hover:brightness-95'),
  danger: cn(pill, 'bg-danger text-white enabled:hover:brightness-95'),
  toolbar: 'inline-flex h-[34px] min-w-[34px] items-center justify-center rounded-lg px-3 text-[13px] transition-colors hover:bg-fill',
  icon: 'inline-flex size-[34px] shrink-0 items-center justify-center rounded-lg bg-fill text-accent hover:brightness-95',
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
