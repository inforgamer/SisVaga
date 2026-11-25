import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import type { Occupancy } from '@/services/api'

export function OccupancyChart({ data }: { data: Occupancy }) {
  const slices = [
    { name: 'Livres', value: data.free, color: 'var(--free)' },
    { name: 'Ocupadas', value: data.occupied, color: 'var(--occupied)' },
  ]
  return (
    <figure className="flex flex-col items-center gap-4">
      <div className="relative h-48 w-full" role="img" aria-label={`${data.occupied} ocupadas e ${data.free} livres de ${data.total} vagas`}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={slices} dataKey="value" innerRadius="68%" outerRadius="95%" stroke="var(--card)" strokeWidth={3} startAngle={90} endAngle={-270} isAnimationActive={false}>
              {slices.map((s) => <Cell key={s.name} fill={s.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <span className="text-3xl font-semibold tabular-nums">{data.occupancyRate}%</span>
          <span className="text-xs text-muted-foreground">ocupação</span>
        </div>
      </div>
      <figcaption className="flex gap-5 text-sm">
        {slices.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: s.color }} />
            {s.name}: <strong className="tabular-nums">{s.value}</strong>
          </span>
        ))}
      </figcaption>
    </figure>
  )
}
