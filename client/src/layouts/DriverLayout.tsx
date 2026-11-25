import { Link, Outlet } from 'react-router'
import { Logo } from '@/components/Logo'
import { LiveIndicator } from './ManagerLayout'

// Mobile-first shell: single column, large text, no sidebar.
export function DriverLayout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur">
        <Link to="/motorista" aria-label="Início do motorista">
          <Logo subtitle="Encontre sua vaga" />
        </Link>
      </header>
      <main className="flex-1 space-y-4 px-4 py-5">
        <Outlet />
      </main>
      <footer className="flex justify-center border-t px-4 py-3">
        <LiveIndicator />
      </footer>
    </div>
  )
}
