import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

// One EventSource for the whole tab; every subscriber refetches from REST, so the DB stays the only source of truth.
const listeners = new Set<() => void>()
const connListeners = new Set<() => void>()
let source: EventSource | null = null
let connected = false
const setConnected = (v: boolean) => {
  connected = v
  connListeners.forEach((l) => l())
}

function ensureSource() {
  if (source) return
  source = new EventSource('/api/events')
  source.onmessage = () => listeners.forEach((l) => l())
  source.onopen = () => {
    setConnected(true)
    listeners.forEach((l) => l()) // refetch after reconnect: events sent while offline were missed
  }
  source.onerror = () => setConnected(false) // EventSource retries on its own
}

function subscribe(fn: () => void) {
  ensureSource()
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

/** True while the real-time channel to the server is open. */
export function useConnected() {
  return useSyncExternalStore(
    (cb) => {
      ensureSource()
      connListeners.add(cb)
      return () => void connListeners.delete(cb)
    },
    () => connected,
  )
}

/** Fetches on mount, on every server event and (optionally) every refreshMs. */
export function useLive<T>(fetcher: () => Promise<T>, deps: unknown[], refreshMs?: number) {
  const [data, setData] = useState<T>()
  const [error, setError] = useState<string>()
  const [updatedAt, setUpdatedAt] = useState<Date>()
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const load = useCallback(() => {
    fetcherRef.current()
      .then((d) => {
        setData(d)
        setError(undefined)
        setUpdatedAt(new Date())
      })
      .catch((e: Error) => setError(e.message))
  }, [])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, deps)
  useEffect(() => subscribe(load), [load])
  useEffect(() => {
    if (!refreshMs) return
    const t = setInterval(load, refreshMs)
    return () => clearInterval(t)
  }, [load, refreshMs])

  return { data, error, updatedAt }
}
