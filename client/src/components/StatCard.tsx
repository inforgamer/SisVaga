import type { LucideIcon } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({ label, value, icon: Icon, tone }: { label: string; value: string | number; icon: LucideIcon; tone?: 'free' | 'occupied' }) {
  return (
    <Card className="flex-col items-start gap-3 px-4 sm:flex-row sm:items-center sm:gap-4">
      <span
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-lg',
          tone === 'free' ? 'bg-free-soft text-free' : tone === 'occupied' ? 'bg-occupied-soft text-occupied' : 'bg-primary/10 text-primary',
        )}
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold tabular-nums">{value}</p>
      </div>
    </Card>
  )
}
