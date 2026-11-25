import { Car } from 'lucide-react'
import type { Space } from '@/services/api'
import { cn } from '@/lib/utils'
import { StatusBadge } from './StatusBadge'

type Props = { spaces: Space[]; showSensor?: boolean; selectedId?: number; onSelect?: (s: Space) => void }

/** Lot drawing: one row per identifier prefix (A, B, …), with a driving aisle between rows. */
export function SpaceGrid({ spaces, showSensor, selectedId, onSelect }: Props) {
  const rows = Object.entries(Object.groupBy(spaces, (s) => s.identifier.replace(/\d+$/, '')))
  return (
    <div className="space-y-2">
      {rows.map(([row, list], i) => (
        <div key={row}>
          {i > 0 && (
            <div className="my-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">
              <span className="h-px flex-1 border-t border-dashed border-muted-foreground/40" />
              via de circulação
              <span className="h-px flex-1 border-t border-dashed border-muted-foreground/40" />
            </div>
          )}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(6.5rem,1fr))] gap-2">
            {list!.map((s) => (
              <SpaceCard key={s.id} space={s} showSensor={showSensor} selected={s.id === selectedId} onSelect={onSelect} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function SpaceCard({ space, showSensor, selected, onSelect }: { space: Space; showSensor?: boolean; selected?: boolean; onSelect?: (s: Space) => void }) {
  const free = space.status === 'LIVRE'
  const Tag = onSelect ? 'button' : 'div'
  return (
    <Tag
      {...(onSelect && { type: 'button' as const, onClick: () => onSelect(space), 'aria-pressed': selected })}
      aria-label={`Vaga ${space.identifier}: ${space.status}`}
      className={cn(
        'relative flex flex-col items-start gap-2 rounded-lg border-2 bg-card p-3 text-left transition-colors duration-300',
        free ? 'border-free/40' : 'border-occupied/40 bg-occupied-soft/50',
        onSelect && 'cursor-pointer hover:border-primary focus-visible:outline-2 focus-visible:outline-primary',
        selected && 'ring-2 ring-primary ring-offset-2',
      )}
    >
      <div className="flex w-full items-center justify-between">
        <span className="text-lg font-semibold tabular-nums">{space.identifier}</span>
        {!free && <Car className="size-5 text-occupied" aria-hidden />}
      </div>
      <StatusBadge status={space.status} />
      {showSensor && <span className="font-mono text-[10px] text-muted-foreground">{space.sensor ?? 'sem sensor'}</span>}
    </Tag>
  )
}
