export type Status = 'LIVRE' | 'OCUPADA'
export type Occupancy = { total: number; free: number; occupied: number; occupancyRate: number }
export type Lot = Occupancy & { id: number; name: string; address: string; description: string }
export type Space = { id: number; identifier: string; status: Status; sensor: string | null; updatedAt: string }
export type LotDetail = Lot & { spaces: Space[] }
export type Sensor = {
  id: number
  identifier: string
  deviceStatus: string
  lastCommunication: string | null
  online: boolean
  space: { id: number; identifier: string; status: Status }
  lot: { id: number; name: string }
}
export type Update = {
  id: number
  previousStatus: Status
  currentStatus: Status
  source: 'ESP32' | 'SIMULATOR'
  createdAt: string
  parkingSpace: { identifier: string; parkingLot: { name: string } }
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`/api${path}`)
  if (!res.ok) throw new Error((await res.json().catch(() => null))?.error ?? `Erro ${res.status}`)
  return res.json()
}

export const api = {
  lots: () => get<Lot[]>('/lots'),
  lot: (id: number) => get<LotDetail>(`/lots/${id}`),
  sensors: () => get<Sensor[]>('/sensors'),
  updates: (limit = 10) => get<Update[]>(`/updates?limit=${limit}`),
  async postReading(body: { sensor: string; spaceId: number; status: Status; source: 'SIMULATOR' }) {
    const res = await fetch('/api/readings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error ?? `Erro ${res.status}`)
    return data as { changed: boolean; previousStatus: Status; currentStatus: Status; receivedAt: string }
  },
}
