import { useMemo, useState } from 'react'
import type { Bucket, DayEntry } from '../lib/types'
import { monthlyBuckets, overallBucket, weeklyBuckets, yearlyBuckets } from '../lib/metrics'

export type PeriodMode = 'week' | 'month' | 'year' | 'all'

export interface PeriodState {
  mode: PeriodMode
  setMode: (m: PeriodMode) => void
  activeKey: string
  setKey: (k: string) => void
  list: Bucket[]
  current: Bucket | null
  previous: Bucket | null
  filtered: DayEntry[]
}

export function usePeriod(entries: DayEntry[], initial: PeriodMode = 'month'): PeriodState {
  const [mode, setModeRaw] = useState<PeriodMode>(initial)
  const [keyByMode, setKeyByMode] = useState<Record<PeriodMode, string | null>>({
    week: null,
    month: null,
    year: null,
    all: null,
  })

  const list = useMemo<Bucket[]>(() => {
    if (mode === 'week') return weeklyBuckets(entries)
    if (mode === 'month') return monthlyBuckets(entries)
    if (mode === 'year') return yearlyBuckets(entries)
    const all = overallBucket(entries)
    return all ? [all] : []
  }, [entries, mode])

  const activeKey = useMemo(() => {
    const saved = keyByMode[mode]
    if (saved && list.some((b) => b.key === saved)) return saved
    return list.length ? list[list.length - 1].key : '' // default: latest period
  }, [keyByMode, mode, list])

  const currentIdx = list.findIndex((b) => b.key === activeKey)
  const current = currentIdx >= 0 ? list[currentIdx] : null
  const previous = currentIdx > 0 ? list[currentIdx - 1] : null

  const filtered = useMemo(() => {
    if (mode === 'all' || !current) return entries
    return entries.filter((e) => e.dateObj >= current.start && e.dateObj <= current.end)
  }, [entries, mode, current])

  const setMode = (m: PeriodMode) => setModeRaw(m)
  const setKey = (k: string) => setKeyByMode((prev) => ({ ...prev, [mode]: k }))

  return { mode, setMode, activeKey, setKey, list, current, previous, filtered }
}
