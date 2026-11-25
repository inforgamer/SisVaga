import { Card } from '@/components/ui/card'
import { useManager } from '@/layouts/ManagerLayout'
import { PageHeader } from './PageHeader'

export default function Lots() {
  const { lots } = useManager()
  return (
    <>
      <PageHeader title="Estacionamentos" subtitle="O primeiro é o estacionamento do MVP; os demais demonstram a expansão futura do sistema." />
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Estacionamento</th>
              <th className="px-4 py-3 text-right font-medium">Vagas</th>
              <th className="px-4 py-3 text-right font-medium">Livres</th>
              <th className="px-4 py-3 text-right font-medium">Ocupadas</th>
              <th className="px-4 py-3 font-medium">Ocupação</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {lots.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{l.name}</p>
                  <p className="text-xs text-muted-foreground">{l.address} · {l.description}</p>
                </td>
                <td className="px-4 py-3 text-right tabular-nums">{l.total}</td>
                <td className="px-4 py-3 text-right tabular-nums text-free">{l.free}</td>
                <td className="px-4 py-3 text-right tabular-nums text-occupied">{l.occupied}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-24 overflow-hidden rounded-full bg-free-soft" aria-hidden>
                      <div className="h-full bg-occupied transition-[width] duration-500" style={{ width: `${l.occupancyRate}%` }} />
                    </div>
                    <span className="tabular-nums">{l.occupancyRate}%</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </>
  )
}
