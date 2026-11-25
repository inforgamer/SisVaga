import { Wifi, WifiOff } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { LoadState } from '@/components/LoadState'
import { StatusBadge } from '@/components/StatusBadge'
import { useLive } from '@/hooks/useLive'
import { useManager } from '@/layouts/ManagerLayout'
import { cn } from '@/lib/utils'
import { api } from '@/services/api'
import { PageHeader } from './PageHeader'

export default function Sensors() {
  const { lot } = useManager()
  // 15 s refresh so "online" goes stale even when no event arrives
  const { data, error } = useLive(api.sensors, [], 15_000)
  const sensors = data?.filter((s) => s.lot.id === lot.id)
  const online = sensors?.filter((s) => s.online).length ?? 0

  return (
    <>
      <PageHeader
        title="Dispositivos e sensores"
        subtitle={`${lot.name} · ${online} de ${sensors?.length ?? 0} sensores comunicaram nos últimos 60 s`}
      />
      {!sensors ? (
        <LoadState error={error} />
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Sensor</th>
                <th className="px-4 py-3 font-medium">Vaga</th>
                <th className="px-4 py-3 font-medium">Estado da vaga</th>
                <th className="px-4 py-3 font-medium">Comunicação</th>
                <th className="px-4 py-3 font-medium">Última comunicação</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sensors.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-2.5 font-mono text-xs">{s.identifier}</td>
                  <td className="px-4 py-2.5 font-medium">{s.space.identifier}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={s.space.status} /></td>
                  <td className="px-4 py-2.5">
                    <span className={cn('flex items-center gap-1.5 text-xs', s.online ? 'text-free' : 'text-muted-foreground')}>
                      {s.online ? <Wifi className="size-4" aria-hidden /> : <WifiOff className="size-4" aria-hidden />}
                      {s.online ? 'Online' : 'Sem comunicação'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground">
                    {s.lastCommunication ? new Date(s.lastCommunication).toLocaleString('pt-BR') : 'nunca'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  )
}
