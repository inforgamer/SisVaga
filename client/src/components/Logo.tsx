import { SquareParking } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Logo({ className, subtitle }: { className?: string; subtitle?: string }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
        <SquareParking className="size-5" aria-hidden />
      </span>
      <span className="leading-tight">
        <span className="block font-semibold tracking-wide">SISVAGA</span>
        {subtitle && <span className="block text-xs opacity-70">{subtitle}</span>}
      </span>
    </div>
  )
}
