import { Card, CardContent } from '@/components/ui/card'
import { LoadState } from '@/components/LoadState'
import { SpaceGrid } from '@/components/SpaceGrid'
import { StatusBadge } from '@/components/StatusBadge'
import { useLive } from '@/hooks/useLive'
import { useManager } from '@/layouts/ManagerLayout'
import { api } from '@/services/api'
import { PageHeader } from './PageHeader'

export default function Spaces() {
  const { lot } = useManager()
  const { data, error } = useLive(() => api.lot(lot.id), [lot.id])

  return (
    <>
      <PageHeader title="Monitoramento de vagas" subtitle={`${lot.name} · ${lot.free} livres de ${lot.total}`} />
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-2"><StatusBadge status="LIVRE" /> distância acima do limiar</span>
        <span className="flex items-center gap-2"><StatusBadge status="OCUPADA" /> veículo detectado e confirmado</span>
      </div>
      <Card>
        <CardContent>{data ? <SpaceGrid spaces={data.spaces} showSensor /> : <LoadState error={error} />}</CardContent>
      </Card>
    </>
  )
}
