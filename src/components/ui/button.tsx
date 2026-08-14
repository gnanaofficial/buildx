import * as React from 'react'
import { cn } from '@/lib/utils'

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', children, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-slate-900 text-white hover:bg-slate-800 shadow-sm active:scale-[0.98]',
      outline: 'border border-slate-200 bg-white hover:bg-slate-100 text-slate-900 shadow-xs',
      secondary: 'bg-slate-100 text-slate-900 hover:bg-slate-200/80 border border-slate-200/80',
      ghost: 'hover:bg-slate-100 text-slate-700 hover:text-slate-900',
      destructive: 'bg-rose-600 hover:bg-rose-500 text-white shadow-xs',
      link: 'text-slate-900 underline-offset-4 hover:underline'
    }

    const sizeStyles = {
      default: 'h-9 px-4 py-2 text-sm',
      sm: 'h-8 rounded-md px-3 text-xs',
      lg: 'h-11 rounded-lg px-6 text-base font-medium',
      icon: 'h-9 w-9 p-0 flex items-center justify-center'
    }

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer rounded-lg select-none',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
