import type { Bucket, DayEntry, Summary } from './types'
import { fmtDateShort, fmtMonthLong } from './format'

function mean(values: number[]): number | null {
  if (!values.length) return null
  return values.reduce((a, b) => a + b, 0) / values.length
}

function pick(entries: DayEntry[], key: keyof DayEntry): number[] {
  return entries
    .map((e) => e[key])
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v))
}

export function summarize(entries: DayEntry[]): Summary {
  const withWeight = entries.filter((e) => typeof e.weightKg === 'number')
  const withWaist = entries.filter((e) => typeof e.waistCm === 'number')
  const withBP = entries.filter(
    (e) => e.bpSystolic !== null && e.bpDiastolic !== null,
  )
  const bloodTests = entries.filter(
    (e) => e.glucose !== null || e.cholesterol !== null || e.gout !== null,
  )

  const firstWeight = withWeight[0]?.weightKg ?? null
  const latestWeight = withWeight[withWeight.length - 1]?.weightKg ?? null
  const latestWaist = withWaist[withWaist.length - 1]?.waistCm ?? null
  const firstWaist = withWaist[0]?.waistCm ?? null
  const latestBpEntry = withBP[withBP.length - 1]

  return {
    entries: entries.length,
    firstDate: entries[0]?.dateObj ?? null,
    lastDate: entries[entries.length - 1]?.dateObj ?? null,
    totalWorkouts: entries.filter((e) => e.isWorkout).length,
    restDays: entries.filter((e) => !e.isWorkout).length,
    totalDuration: pick(entries, 'durationMin').reduce((a, b) => a + b, 0),
    runSessions: entries.filter((e) => (e.distanceKm ?? 0) > 0).length,
    runDistance: pick(entries, 'distanceKm').reduce((a, b) => a + b, 0),
    avgPace: mean(pick(entries, 'paceMin')),
    avgSleep: mean(pick(entries, 'sleepHours')),
    avgRHR: mean(pick(entries, 'rhr')),
    latestWeight,
    firstWeight,
    weightChange:
      latestWeight !== null && firstWeight !== null
        ? latestWeight - firstWeight
        : null,
    avgWeight: mean(pick(entries, 'weightKg')),
    latestWaist,
    waistChange:
      latestWaist !== null && firstWaist !== null
        ? latestWaist - firstWaist
        : null,
    avgSystolic: mean(pick(withBP, 'bpSystolic')),
    avgDiastolic: mean(pick(withBP, 'bpDiastolic')),
    latestBP: latestBpEntry
      ? { sys: latestBpEntry.bpSystolic!, dia: latestBpEntry.bpDiastolic! }
      : null,
    latestBloodTest: bloodTests[bloodTests.length - 1] ?? null,
    workoutStreak: currentStreak(entries),
  }
}

function currentStreak(entries: DayEntry[]): number {
  // consecutive most-recent days that were workouts
  let streak = 0
  for (let i = entries.length - 1; i >= 0; i--) {
    if (entries[i].isWorkout) streak++
    else break
  }
  return streak
}

function bucketize(entries: DayEntry[], key: string, label: string, start: Date, end: Date): Bucket {
  return {
    key,
    label,
    start,
    end,
    days: entries.length,
    workouts: entries.filter((e) => e.isWorkout).length,
    runSessions: entries.filter((e) => (e.distanceKm ?? 0) > 0).length,
    runDistance: pick(entries, 'distanceKm').reduce((a, b) => a + b, 0),
    totalDuration: pick(entries, 'durationMin').reduce((a, b) => a + b, 0),
    avgDuration: mean(pick(entries.filter((e) => e.isWorkout), 'durationMin')),
    avgPace: mean(pick(entries, 'paceMin')),
    avgRHR: mean(pick(entries, 'rhr')),
    avgWeight: mean(pick(entries, 'weightKg')),
    avgSystolic: mean(pick(entries, 'bpSystolic')),
    avgDiastolic: mean(pick(entries, 'bpDiastolic')),
    avgSleep: mean(pick(entries, 'sleepHours')),
    avgWaist: mean(pick(entries, 'waistCm')),
    avgFasting: mean(pick(entries, 'fastingHours')),
  }
}

function startOfWeek(d: Date): Date {
  const x = new Date(d)
  const day = (x.getDay() + 6) % 7 // Monday = 0
  x.setDate(x.getDate() - day)
  x.setHours(0, 0, 0, 0)
  return x
}

export function weeklyBuckets(entries: DayEntry[]): Bucket[] {
  const map = new Map<string, DayEntry[]>()
  for (const e of entries) {
    const ws = startOfWeek(e.dateObj)
    const key = ws.toISOString().slice(0, 10)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(e)
  }
  const buckets: Bucket[] = []
  for (const [key, list] of [...map.entries()].sort()) {
    const start = new Date(key)
    const end = new Date(start)
    end.setDate(end.getDate() + 6)
    buckets.push(
      bucketize(list, key, `${fmtDateShort(start)}\u2013${fmtDateShort(end)}`, start, end),
    )
  }
  return buckets
}

export function monthlyBuckets(entries: DayEntry[]): Bucket[] {
  const map = new Map<string, DayEntry[]>()
  for (const e of entries) {
    const key = `${e.dateObj.getFullYear()}-${String(e.dateObj.getMonth() + 1).padStart(2, '0')}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(e)
  }
  const buckets: Bucket[] = []
  for (const [key, list] of [...map.entries()].sort()) {
    const [y, m] = key.split('-').map(Number)
    const start = new Date(y, m - 1, 1)
    const end = new Date(y, m, 0)
    buckets.push(bucketize(list, key, fmtMonthLong(start), start, end))
  }
  return buckets
}

export function yearlyBuckets(entries: DayEntry[]): Bucket[] {
  const map = new Map<string, DayEntry[]>()
  for (const e of entries) {
    const key = String(e.dateObj.getFullYear())
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(e)
  }
  const buckets: Bucket[] = []
  for (const [key, list] of [...map.entries()].sort()) {
    const y = Number(key)
    const start = new Date(y, 0, 1)
    const end = new Date(y, 11, 31)
    buckets.push(bucketize(list, key, key, start, end))
  }
  return buckets
}

export function overallBucket(entries: DayEntry[]): Bucket | null {
  if (!entries.length) return null
  const start = entries[0].dateObj
  const end = entries[entries.length - 1].dateObj
  return bucketize(entries, 'all', 'Semua Waktu', start, end)
}
