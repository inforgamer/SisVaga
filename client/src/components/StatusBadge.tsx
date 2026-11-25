import { CircleCheck, CircleX } from 'lucide-react'
import type { Status } from '@/services/api'
import { cn } from '@/lib/utils'

// Status is always shown as color + icon + text, never color alone.
export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const free = status === 'LIVRE'
  const Icon = free ? CircleCheck : CircleX
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold tracking-wide',
        free ? 'bg-free-soft text-free' : 'bg-occupied-soft text-occupied',
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {status}
    </span>
  )
}
