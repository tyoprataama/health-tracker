import { useMemo, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { Search, Dumbbell, Moon, Sigma } from 'lucide-react'
import type { Bucket, DayEntry, WorkoutType } from '../lib/types'
import { fmtDate, fmtHoursMin, fmtMonthLong, num, paceLabel, sleepLabel } from '../lib/format'
import { monthlyBuckets } from '../lib/metrics'

const DASH = '\u2014'

// Distinct color per workout type (inline hex so it never depends on the
// Tailwind color palette being present).
const WORKOUT_COLORS: Record<WorkoutType, string> = {
  Rest: "#E0836B",
  Cardio: "#E0A83B",
  "Leg Day": "#5FBF8B",
  "Triceps + Chest": "#5E9FE8",
  "Biceps + Back": "#BF8EDA",
  "Back + Chest": "#4FBFB0",
  Other: "#8B93A7",
};

function WorkoutBadge({ e }: { e: DayEntry }) {
  const color = WORKOUT_COLORS[e.workoutType] ?? WORKOUT_COLORS.Other
  const label = e.isWorkout ? e.body || e.workoutType : 'Rest'
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
      style={{ color, borderColor: `${color}55`, background: `${color}1A` }}
    >
      {e.isWorkout ? <Dumbbell className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
      {label}
    </span>
  )
}

function monthKeyOf(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function DayRow({ e, i, compact }: { e: DayEntry; i: number; compact: boolean }) {
  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2, delay: Math.min(i * 0.01, 0.3) }}
      className="border-b border-hairline last:border-0 hover:bg-accent-soft/40"
    >
      <td className="whitespace-nowrap px-3 py-2.5 font-medium text-fg">{fmtDate(e.dateObj)}</td>
      <td className="px-3 py-2.5"><WorkoutBadge e={e} /></td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.durationMin !== null ? `${num(e.durationMin, 0)}m` : DASH}</td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.distanceKm !== null ? `${num(e.distanceKm, 2)} km` : DASH}</td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.paceMin !== null ? paceLabel(e.paceMin) : DASH}</td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.sleepHours !== null ? sleepLabel(e.sleepHours) : DASH}</td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.fastingHours !== null ? sleepLabel(e.fastingHours) : DASH}</td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.rhr !== null ? num(e.rhr, 0) : DASH}</td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.bpSystolic !== null ? `${e.bpSystolic}/${e.bpDiastolic}` : DASH}</td>
      <td className="px-3 py-2.5 text-right text-fg-muted">{e.waistCm !== null ? num(e.waistCm, 1) : DASH}</td>
      <td className="px-3 py-2.5 text-right font-semibold text-fg">{e.weightKg !== null ? num(e.weightKg, 1) : DASH}</td>
      {!compact && (
        <td className="max-w-[220px] px-3 py-2.5 text-fg-muted">
          <span className="line-clamp-2 text-xs">{e.notes || DASH}</span>
        </td>
      )}
    </motion.tr>
  )
}

// Monthly summary: the only Σ marker sits on the month label. Every value cell
// is plain (no Σ/ø prefixes) and the whole row has a distinct background.
function MonthSummaryRow({ b, compact }: { b: Bucket; compact: boolean }) {
  const cell = 'px-3 py-2.5 text-right text-white'
  return (
    <tr className="border-y-2 border-accent-strong/40 bg-[#3991fc] text-sm font-semibold">
      <td className="whitespace-nowrap px-3 py-2.5">
        <div className="flex items-center gap-1.5 text-white">
          <Sigma className="h-3.5 w-3.5" />
          <span className="font-semibold">{fmtMonthLong(b.start)}</span>
        </div>
        <div className="text-[11px] font-normal text-white">
          Total &amp; rata-rata · {b.days} hari
        </div>
      </td>
      <td className="px-3 py-2.5 text-white">{num(b.workouts, 0)} sesi</td>
      <td className={cell}>{fmtHoursMin(b.totalDuration)}</td>
      <td className={cell}>{num(b.runDistance, 1)} km</td>
      <td className={cell}>
        {b.avgPace !== null ? paceLabel(b.avgPace) : DASH}
      </td>
      <td className={cell}>
        {b.avgSleep !== null ? sleepLabel(b.avgSleep) : DASH}
      </td>
      <td className={cell}>
        {b.avgFasting !== null ? sleepLabel(b.avgFasting) : DASH}
      </td>
      <td className={cell}>{b.avgRHR !== null ? num(b.avgRHR, 0) : DASH}</td>
      <td className={cell}>
        {b.avgSystolic !== null
          ? `${num(b.avgSystolic, 0)}/${num(b.avgDiastolic, 0)}`
          : DASH}
      </td>
      <td className={cell}>
        {b.avgWaist !== null ? num(b.avgWaist, 1) : DASH}
      </td>
      <td className={cell}>
        {b.avgWeight !== null ? num(b.avgWeight, 1) : DASH}
      </td>
      {!compact && <td className="px-3 py-2.5" />}
    </tr>
  );
}

export function DataTable({
  entries,
  compact = false,
}: {
  entries: DayEntry[]
  compact?: boolean
}) {
  const [q, setQ] = useState('')

  const rows = useMemo(() => {
    const list = [...entries].reverse() // latest first
    if (!q.trim()) return list
    const term = q.toLowerCase()
    return list.filter(
      (e) =>
        e.body.toLowerCase().includes(term) ||
        e.notes.toLowerCase().includes(term) ||
        fmtDate(e.dateObj).toLowerCase().includes(term),
    )
  }, [entries, q])

  const monthMap = useMemo(() => {
    const map = new Map<string, Bucket>()
    for (const b of monthlyBuckets(entries)) map.set(b.key, b)
    return map
  }, [entries])

  const showSummaries = !compact && !q.trim()
  const colCount = compact ? 11 : 12

  const body: ReactNode[] = []
  let lastMonth = ''
  rows.forEach((e, i) => {
    const mk = monthKeyOf(e.dateObj)
    if (showSummaries && mk !== lastMonth) {
      const bucket = monthMap.get(mk)
      if (bucket) body.push(<MonthSummaryRow key={`sum-${mk}`} b={bucket} compact={compact} />)
      lastMonth = mk
    }
    body.push(<DayRow key={`${e.date}-${i}`} e={e} i={i} compact={compact} />)
  })

  return (
    <div>
      {!compact && (
        <div className="mb-3">
          <div className="relative max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari tanggal, latihan, catatan…"
              className="w-full rounded-xl border border-hairline bg-canvas px-3 py-2.5 pl-9 text-sm outline-none focus:border-accent-strong focus:ring-2 focus:ring-accent-strong/25"
            />
          </div>
          {q.trim() && (
            <p className="mt-2 text-xs text-fg-muted">Baris ringkasan bulanan disembunyikan saat mencari.</p>
          )}
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border border-hairline bg-surface shadow-card">
        <table className="w-full min-w-[900px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-hairline text-left text-xs text-fg-muted">
              <th className="px-3 py-3 font-medium">Tanggal</th>
              <th className="px-3 py-3 font-medium">Latihan</th>
              <th className="px-3 py-3 text-right font-medium">Durasi</th>
              <th className="px-3 py-3 text-right font-medium">Jarak</th>
              <th className="px-3 py-3 text-right font-medium">Pace</th>
              <th className="px-3 py-3 text-right font-medium">Tidur</th>
              <th className="px-3 py-3 text-right font-medium">Puasa</th>
              <th className="px-3 py-3 text-right font-medium">RHR</th>
              <th className="px-3 py-3 text-right font-medium">Tensi</th>
              <th className="px-3 py-3 text-right font-medium">Pinggang</th>
              <th className="px-3 py-3 text-right font-medium">Berat</th>
              {!compact && <th className="px-3 py-3 font-medium">Catatan</th>}
            </tr>
          </thead>
          <tbody>
            {body}
            {!rows.length && (
              <tr>
                <td colSpan={colCount} className="px-3 py-10 text-center text-sm text-fg-muted">
                  Tidak ada data yang cocok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
