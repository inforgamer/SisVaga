import { CircleCheck, CircleX, Gauge, SquareParking } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OccupancyChart } from '@/components/OccupancyChart'
import { StatCard } from '@/components/StatCard'
import { StatusBadge } from '@/components/StatusBadge'
import { useLive } from '@/hooks/useLive'
import { useManager } from '@/layouts/ManagerLayout'
import { api } from '@/services/api'
import { PageHeader } from './PageHeader'

export default function Overview() {
  const { lot } = useManager()
  const { data: updates } = useLive(() => api.updates(8), [])

  return (
    <>
      <PageHeader title={lot.name} subtitle={`${lot.address} · ${lot.description}`} />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatCard label="Total de vagas" value={lot.total} icon={SquareParking} />
        <StatCard label="Vagas ocupadas" value={lot.occupied} icon={CircleX} tone="occupied" />
        <StatCard label="Vagas livres" value={lot.free} icon={CircleCheck} tone="free" />
        <StatCard label="Taxa de ocupação" value={`${lot.occupancyRate}%`} icon={Gauge} />
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Distribuição atual das vagas</CardTitle>
          </CardHeader>
          <CardContent>
            <OccupancyChart data={lot} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Últimas mudanças recebidas</CardTitle>
            <p className="text-xs text-muted-foreground">Registro de comunicação dos sensores (todos os estacionamentos)</p>
          </CardHeader>
          <CardContent>
            {!updates?.length ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Nenhuma mudança recebida ainda. Use o simulador ou o ESP32.</p>
            ) : (
              <ul className="divide-y text-sm">
                {updates.map((u) => (
                  <li key={u.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                    <span className="w-16 font-mono text-xs text-muted-foreground">{new Date(u.createdAt).toLocaleTimeString('pt-BR')}</span>
                    <span className="font-medium">Vaga {u.parkingSpace.identifier}</span>
                    <span className="text-muted-foreground">{u.parkingSpace.parkingLot.name}</span>
                    <span className="ml-auto flex items-center gap-1.5">
                      <StatusBadge status={u.currentStatus} />
                      <span className="rounded border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">{u.source}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  )
}
