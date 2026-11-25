import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router'
import { Logo } from '@/components/Logo'
import { DriverLayout } from '@/layouts/DriverLayout'
import { ManagerLayout } from '@/layouts/ManagerLayout'
import LotDetail from '@/pages/driver/LotDetail'
import LotList from '@/pages/driver/LotList'
import Lots from '@/pages/manager/Lots'
import Overview from '@/pages/manager/Overview'
import Sensors from '@/pages/manager/Sensors'
import Spaces from '@/pages/manager/Spaces'
import Simulator from '@/pages/simulator/Simulator'

const entries = [
  { to: '/motorista', title: 'Sou motorista', desc: 'Veja as vagas livres agora' },
  { to: '/gerente', title: 'Painel do gerente', desc: 'Ocupação, vagas e sensores' },
  { to: '/simulador', title: 'Simulador de hardware', desc: 'ESP32 + HC-SR04 virtual' },
]

function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-6 p-6">
      <Logo subtitle="Monitoramento inteligente de vagas" />
      <nav className="grid gap-3">
        {entries.map((e) => (
          <Link key={e.to} to={e.to} className="rounded-xl border bg-card p-4 transition-colors hover:border-primary">
            <p className="font-medium">{e.title}</p>
            <p className="text-sm text-muted-foreground">{e.desc}</p>
          </Link>
        ))}
      </nav>
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/gerente" element={<ManagerLayout />}>
          <Route index element={<Overview />} />
          <Route path="vagas" element={<Spaces />} />
          <Route path="estacionamentos" element={<Lots />} />
          <Route path="sensores" element={<Sensors />} />
        </Route>
        <Route path="/motorista" element={<DriverLayout />}>
          <Route index element={<LotList />} />
          <Route path=":id" element={<LotDetail />} />
        </Route>
        <Route path="/simulador" element={<Simulator />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
