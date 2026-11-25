import { ArrowLeft, MapPin } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { LoadState } from '@/components/LoadState'
import { SpaceGrid } from '@/components/SpaceGrid'
import { useLive } from '@/hooks/useLive'
import { api } from '@/services/api'
import { availability } from './LotList'

export default function LotDetail() {
  const id = Number(useParams().id)
  const { data: lot, error } = useLive(() => api.lot(id), [id])

  return (
    <>
      <Link to="/motorista" className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-primary">
        <ArrowLeft className="size-4" aria-hidden /> Estacionamentos
      </Link>
      {!lot ? (
        <LoadState error={error} />
      ) : (
        <>
          <div>
            <h1 className="text-2xl font-semibold leading-tight tracking-tight">{lot.name}</h1>
            <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" aria-hidden /> {lot.address}
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Livres" value={lot.free} className="bg-free-soft text-free" />
            <Stat label="Ocupadas" value={lot.occupied} className="bg-occupied-soft text-occupied" />
            <Stat label="Capacidade" value={lot.total} className="bg-muted" />
          </dl>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {lot.free === 0 ? 'Estacionamento lotado no momento.' : `${availability(lot)}% das vagas estão disponíveis agora.`}
          </p>
          <section aria-labelledby="mapa" className="space-y-3">
            <h2 id="mapa" className="font-semibold">Mapa das vagas</h2>
            <SpaceGrid spaces={lot.spaces} />
          </section>
        </>
      )}
    </>
  )
}

function Stat({ label, value, className }: { label: string; value: number; className: string }) {
  return (
    <div className={`rounded-xl px-2 py-3 ${className}`}>
      <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
      <dt className="text-xs font-medium">{label}</dt>
    </div>
  )
}
