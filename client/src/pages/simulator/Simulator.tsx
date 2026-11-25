import { Car, CarFront, Cpu, LogOut, Radio } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadState } from '@/components/LoadState'
import { Logo } from '@/components/Logo'
import { SpaceGrid } from '@/components/SpaceGrid'
import { StatusBadge } from '@/components/StatusBadge'
import { useLive } from '@/hooks/useLive'
import { LiveIndicator } from '@/layouts/ManagerLayout'
import { cn } from '@/lib/utils'
import { api, type Space } from '@/services/api'
import { classify, initialState, step, type ConfirmState } from '@/simulator/confirmation'

const READ_MS = 500 // same period as the firmware
const HEARTBEAT_MS = 30_000
const MAX_CM = 400 // HC-SR04 range
const EMPTY_CM = 200 // sensor to floor
const CAR_CM = 60 // sensor to car roof

type Sample = { t: number; cm: number; raw: 'LIVRE' | 'OCUPADA'; count: number; confirmed: boolean }
type Tx = { at: Date; ok: boolean; text: string }

export default function Simulator() {
  const { data: lots } = useLive(api.lots, [])
  const [lotId, setLotId] = useState(1)
  const { data: lot, error } = useLive(() => api.lot(lotId), [lotId])
  const [space, setSpace] = useState<Space>()

  const [distance, setDistance] = useState(EMPTY_CM)
  const [threshold, setThreshold] = useState(120)
  const [needed, setNeeded] = useState(3)
  const [target, setTarget] = useState<number | null>(null)
  const [samples, setSamples] = useState<Sample[]>([])
  const [confirm, setConfirm] = useState<ConfirmState>(initialState())
  const [tx, setTx] = useState<Tx[]>([])

  // refs let the fixed-period timers read the latest values
  const live = useRef({ distance, threshold, needed, confirm, space })
  live.current = { distance, threshold, needed, confirm, space }

  function select(s: Space) {
    setSpace(s)
    setDistance(s.status === 'OCUPADA' ? CAR_CM : EMPTY_CM)
    setTarget(null)
    setSamples([])
    setTx([])
    setConfirm(initialState(s.status)) // device starts in sync with the stored state
  }

  async function send(status: 'LIVRE' | 'OCUPADA', kind: 'mudança' | 'heartbeat') {
    const s = live.current.space
    if (!s?.sensor) return false
    try {
      const r = await api.postReading({ sensor: s.sensor, spaceId: s.id, status, source: 'SIMULATOR' })
      setTx((l) => [{ at: new Date(), ok: true, text: `${kind}: ${status} → HTTP 200${r.changed ? ', vaga atualizada no banco' : ''}` }, ...l].slice(0, 6))
      return true
    } catch (e) {
      setTx((l) => [{ at: new Date(), ok: false, text: `${kind}: ${status} → falhou (${(e as Error).message})` }, ...l].slice(0, 6))
      return false
    }
  }

  // Sensor loop: one noisy measurement per READ_MS, fed to the confirmation filter.
  useEffect(() => {
    if (!space) return
    const timer = setInterval(() => {
      const { distance, threshold, needed, confirm } = live.current
      const cm = Math.max(2, Math.round(distance + (Math.random() * 4 - 2))) // ±2 cm sensor noise
      const raw = classify(cm, threshold)
      const { state, changed } = step(confirm, raw, needed)
      setConfirm(state)
      setSamples((l) => [{ t: Date.now(), cm, raw, count: state.count, confirmed: changed }, ...l].slice(0, 8))
      if (changed) {
        // persist only after confirmation; on failure roll back so the next readings retry
        send(state.confirmed!, 'mudança').then((ok) => !ok && setConfirm(confirm))
      }
    }, READ_MS)
    const beat = setInterval(() => {
      const c = live.current.confirm.confirmed
      if (c) send(c, 'heartbeat')
    }, HEARTBEAT_MS)
    return () => {
      clearInterval(timer)
      clearInterval(beat)
    }
  }, [space?.id])

  // Vehicle animation: move the distance toward the target ~10 cm per 100 ms.
  useEffect(() => {
    if (target === null) return
    const t = setInterval(() => {
      setDistance((d) => {
        if (Math.abs(target - d) <= 10) {
          setTarget(null)
          return target
        }
        return d + Math.sign(target - d) * 10
      })
    }, 100)
    return () => clearInterval(t)
  }, [target])

  const dbSpace = lot?.spaces.find((s) => s.id === space?.id)
  const raw = classify(distance, threshold)

  return (
    <div className="min-h-dvh">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-sidebar px-4 py-3 text-sidebar-foreground md:px-8">
        <Link to="/">
          <Logo subtitle="Simulador de hardware · ESP32 + HC-SR04" />
        </Link>
        <nav className="flex gap-4 text-sm text-sidebar-muted">
          <Link to="/gerente" className="hover:text-sidebar-foreground">Painel do gerente</Link>
          <Link to="/motorista" className="hover:text-sidebar-foreground">App do motorista</Link>
        </nav>
      </header>

      <main className="grid gap-4 px-4 py-6 md:px-8 lg:grid-cols-[minmax(0,1fr)_26rem]">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle>1. Selecione uma vaga</CardTitle>
            <select
              aria-label="Estacionamento"
              value={lotId}
              onChange={(e) => {
                setLotId(Number(e.target.value))
                setSpace(undefined)
              }}
              className="rounded-md border bg-background px-2 py-1.5 text-sm font-medium"
            >
              {lots?.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </CardHeader>
          <CardContent className="space-y-3">
            {lot ? <SpaceGrid spaces={lot.spaces} showSensor selectedId={space?.id} onSelect={select} /> : <LoadState error={error} />}
            <LiveIndicator />
          </CardContent>
        </Card>

        <div className="space-y-4">
          {!space ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                <Cpu className="mx-auto mb-3 size-8 opacity-50" aria-hidden />
                Escolha uma vaga para ligar o sensor virtual dela.
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>2. Sensor {space.sensor} · vaga {space.identifier}</CardTitle>
                  <p className="text-xs text-muted-foreground">Leitura a cada {READ_MS} ms com ruído de ±2 cm, como no firmware.</p>
                </CardHeader>
                <CardContent className="space-y-5">
                  <DistanceGauge distance={distance} threshold={threshold} />

                  <div className="grid grid-cols-2 gap-2">
                    <Button onClick={() => setTarget(CAR_CM)} disabled={target !== null}>
                      <CarFront aria-hidden /> Aproximar veículo
                    </Button>
                    <Button variant="outline" onClick={() => setTarget(EMPTY_CM)} disabled={target !== null}>
                      <LogOut aria-hidden /> Saída do veículo
                    </Button>
                  </div>

                  <Range label="Distância simulada" unit="cm" min={2} max={MAX_CM} value={distance} onChange={(v) => { setTarget(null); setDistance(v) }} />
                  <Range label="Limiar de ocupação" unit="cm" min={20} max={300} value={threshold} onChange={setThreshold} />
                  <Range label="Leituras consecutivas para confirmar" unit="" min={1} max={10} value={needed} onChange={setNeeded} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>3. Classificação</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  <dl className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-muted p-2">
                      <dt className="text-[11px] text-muted-foreground">Leitura atual</dt>
                      <dd className="mt-1"><StatusBadge status={raw} /></dd>
                    </div>
                    <div className="rounded-lg bg-muted p-2">
                      <dt className="text-[11px] text-muted-foreground">Confirmação</dt>
                      <dd className="mt-1 font-mono font-semibold" aria-live="polite">{confirm.count}/{needed}</dd>
                    </div>
                    <div className="rounded-lg bg-muted p-2">
                      <dt className="text-[11px] text-muted-foreground">Dispositivo</dt>
                      <dd className="mt-1">{confirm.confirmed && <StatusBadge status={confirm.confirmed} />}</dd>
                    </div>
                  </dl>
                  <p className="flex items-center justify-between rounded-lg border p-2">
                    <span className="text-muted-foreground">Estado no banco (fonte oficial)</span>
                    {dbSpace && <StatusBadge status={dbSpace.status} />}
                  </p>

                  <ol className="space-y-0.5 font-mono text-xs" aria-label="Últimas leituras">
                    {samples.map((s) => (
                      <li key={s.t} className={cn('flex justify-between rounded px-2 py-0.5', s.confirmed && 'bg-primary/10 font-semibold')}>
                        <span>{s.cm.toString().padStart(3, ' ')} cm</span>
                        <span className={s.raw === 'LIVRE' ? 'text-free' : 'text-occupied'}>{s.raw}</span>
                        <span className="text-muted-foreground">{s.confirmed ? 'CONFIRMADO' : s.count ? `${s.count}/${needed}` : '—'}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2"><Radio className="size-4" aria-hidden /> 4. Transmissão HTTP</CardTitle>
                  <p className="text-xs text-muted-foreground">POST /api/readings com source SIMULATOR. Só ocorre após confirmação, ou como heartbeat a cada 30 s.</p>
                </CardHeader>
                <CardContent>
                  {tx.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Nenhuma transmissão ainda.</p>
                  ) : (
                    <ul className="space-y-1 text-xs">
                      {tx.map((t) => (
                        <li key={t.at.getTime()} className={t.ok ? '' : 'text-occupied'}>
                          <span className="font-mono text-muted-foreground">{t.at.toLocaleTimeString('pt-BR')}</span> {t.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

function Range({ label, unit, min, max, value, onChange }: { label: string; unit: string; min: number; max: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block space-y-1.5">
      <span className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-mono font-semibold tabular-nums">{value}{unit && ` ${unit}`}</span>
      </span>
      <input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-primary" />
    </label>
  )
}

/** Side view: sensor at the top, beam down to the nearest surface, threshold line. */
function DistanceGauge({ distance, threshold }: { distance: number; threshold: number }) {
  const pct = (cm: number) => `${(Math.min(cm, MAX_CM) / MAX_CM) * 100}%`
  const occupied = distance < threshold
  return (
    <div className="relative h-44 overflow-hidden rounded-lg border bg-muted/40" aria-hidden>
      <div className="absolute top-0 left-1/2 z-10 -translate-x-1/2 rounded-b bg-sidebar px-2 py-0.5 font-mono text-[10px] text-sidebar-foreground">HC-SR04</div>
      <div className="absolute top-0 left-1/2 w-0.5 -translate-x-1/2 bg-primary/40 transition-[height] duration-100" style={{ height: pct(distance) }} />
      <div className="absolute inset-x-0 border-t border-dashed border-occupied/70" style={{ top: pct(threshold) }}>
        <span className="absolute right-1 -top-4 text-[10px] text-occupied">limiar {threshold} cm</span>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 transition-[top] duration-100" style={{ top: pct(distance) }}>
        {distance < EMPTY_CM - 5 ? (
          <Car className={cn('size-10 -translate-y-1', occupied ? 'text-occupied' : 'text-muted-foreground')} />
        ) : (
          <span className="block h-1 w-24 -translate-x-1/4 rounded bg-muted-foreground/40" />
        )}
      </div>
      <span className="absolute bottom-1 left-2 font-mono text-[10px] text-muted-foreground">{distance} cm</span>
    </div>
  )
}
