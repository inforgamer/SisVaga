import { ChevronRight, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { LoadState } from '@/components/LoadState'
import { useLive } from '@/hooks/useLive'
import { api, type Lot } from '@/services/api'
import { cn } from '@/lib/utils'

export default function LotList() {
  const { data: lots, error } = useLive(api.lots, [])
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Estacionamentos</h1>
      {!lots ? (
        <LoadState error={error} />
      ) : (
        <ul className="space-y-3">
          {lots.map((lot) => (
            <li key={lot.id}>
              <LotCard lot={lot} />
            </li>
          ))}
        </ul>
      )}
      <p className="text-center text-xs text-muted-foreground">
        Mais de um estacionamento aparece aqui como demonstração da expansão futura do sistema.
      </p>
    </>
  )
}

export const availability = (lot: Lot) => (lot.total ? Math.round((lot.free / lot.total) * 100) : 0)

function LotCard({ lot }: { lot: Lot }) {
  const pct = availability(lot)
  const full = lot.free === 0
  return (
    <Link
      to={`/motorista/${lot.id}`}
      className="flex items-center gap-4 rounded-2xl border bg-card p-4 transition-colors hover:border-primary focus-visible:outline-2 focus-visible:outline-primary active:bg-muted"
    >
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="text-lg font-semibold leading-tight">{lot.name}</p>
          <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{lot.address}</span>
          </p>
        </div>
        <div className="flex items-baseline gap-2">
          <span className={cn('text-3xl font-semibold tabular-nums', full ? 'text-occupied' : 'text-free')}>{lot.free}</span>
          <span className="text-sm font-medium">{full ? 'Lotado' : lot.free === 1 ? 'vaga livre' : 'vagas livres'}</span>
        </div>
        <div className="space-y-1">
          <div
            className="h-2 overflow-hidden rounded-full bg-occupied-soft"
            role="meter"
            aria-label="Disponibilidade"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <div className="h-full rounded-full bg-free transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="flex justify-between text-xs text-muted-foreground">
            <span>{pct}% disponível</span>
            <span className="tabular-nums">
              {lot.total} vagas · {lot.occupied} ocupadas
            </span>
          </p>
        </div>
      </div>
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  )
}
