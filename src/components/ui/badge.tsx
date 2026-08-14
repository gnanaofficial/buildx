import * as React from 'react'
import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'purple' | 'cyan' | 'emerald' | 'accent'
}

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  const variantStyles = {
    default: 'bg-slate-900 text-slate-50 border-transparent',
    secondary: 'bg-slate-100 text-slate-900 border-slate-200',
    outline: 'bg-transparent text-slate-900 border-slate-300',
    purple: 'bg-slate-100 text-slate-900 border-slate-200',
    cyan: 'bg-slate-900 text-white border-transparent',
    emerald: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    accent: 'bg-lime-300/80 text-slate-900 border-lime-400 font-bold'
  }

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-slate-950 focus:ring-offset-2',
        variantStyles[variant],
        className
      )}
      {...props}
    />
  )
}
