import { Building2, Cpu, FlaskConical, LayoutDashboard, LayoutGrid } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useOutletContext } from 'react-router'
import { Logo } from '@/components/Logo'
import { useConnected, useLive } from '@/hooks/useLive'
import { api, type Lot } from '@/services/api'
import { cn } from '@/lib/utils'

const nav = [
  { to: '/gerente', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/gerente/vagas', label: 'Monitoramento de vagas', icon: LayoutGrid },
  { to: '/gerente/estacionamentos', label: 'Estacionamentos', icon: Building2 },
  { to: '/gerente/sensores', label: 'Dispositivos e sensores', icon: Cpu },
]

type Ctx = { lot: Lot; lots: Lot[] }
export const useManager = () => useOutletContext<Ctx>()

export function ManagerLayout() {
  const { data: lots } = useLive(api.lots, [])
  const [lotId, setLotId] = useState(1)
  const lot = lots?.find((l) => l.id === lotId) ?? lots?.[0]

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_1fr]">
      <aside className="flex flex-col gap-6 bg-sidebar p-4 text-sidebar-foreground md:sticky md:top-0 md:h-dvh">
        <Logo subtitle="Painel do gerente" />
        <nav aria-label="Seções" className="flex gap-1 overflow-x-auto md:flex-col">
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors',
                  isActive ? 'bg-sidebar-accent font-medium' : 'text-sidebar-muted hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                )
              }
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </NavLink>
          ))}
        </nav>
        <Link to="/simulador" className="mt-auto hidden items-center gap-2 rounded-md border border-sidebar-border px-3 py-2 text-xs text-sidebar-muted hover:text-sidebar-foreground md:flex">
          <FlaskConical className="size-4" aria-hidden /> Simulador de hardware
        </Link>
      </aside>

      <div className="min-w-0">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-card px-4 py-3 md:px-8">
          <label className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Estacionamento</span>
            <select
              value={lot?.id ?? ''}
              onChange={(e) => setLotId(Number(e.target.value))}
              className="rounded-md border bg-background px-2 py-1.5 font-medium"
            >
              {lots?.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </label>
          <LiveIndicator />
        </header>
        <main className="space-y-6 px-4 py-6 md:px-8">{lot && lots ? <Outlet context={{ lot, lots } satisfies Ctx} /> : null}</main>
      </div>
    </div>
  )
}

export function LiveIndicator() {
  const connected = useConnected()
  return (
    <span role="status" className="flex items-center gap-2 text-xs text-muted-foreground">
      <span className="relative flex size-2">
        {connected && <span className="absolute inline-flex size-full animate-ping rounded-full bg-free opacity-60 motion-reduce:hidden" />}
        <span className={cn('relative inline-flex size-2 rounded-full', connected ? 'bg-free' : 'bg-occupied')} />
      </span>
      {connected ? 'Atualização em tempo real' : 'Sem conexão com o servidor — reconectando…'}
    </span>
  )
}
