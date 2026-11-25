// Same algorithm as simulator/wokwi/sketch.ino — keep both in sync.
export type Status = 'LIVRE' | 'OCUPADA'

/** Raw classification of a single measurement: closer than the threshold = something is in the space. */
export const classify = (distanceCm: number, thresholdCm: number): Status => (distanceCm < thresholdCm ? 'OCUPADA' : 'LIVRE')

export type ConfirmState = { confirmed: Status | null; candidate: Status | null; count: number }
export const initialState = (confirmed: Status | null = null): ConfirmState => ({ confirmed, candidate: null, count: 0 })

/**
 * Feeds one raw reading. The state only changes after `needed` consecutive readings
 * disagree with the confirmed state; any agreeing reading resets the counter (filters noise).
 */
export function step(s: ConfirmState, raw: Status, needed: number): { state: ConfirmState; changed: boolean } {
  if (raw === s.confirmed) return { state: { ...s, candidate: null, count: 0 }, changed: false }
  const count = raw === s.candidate ? s.count + 1 : 1
  if (count >= needed) return { state: { confirmed: raw, candidate: null, count: 0 }, changed: true }
  return { state: { ...s, candidate: raw, count }, changed: false }
}
