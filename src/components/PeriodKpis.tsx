import type { LucideIcon } from 'lucide-react'
import {
  Activity,
  Dumbbell,
  Footprints,
  Gauge,
  HeartPulse,
  MoonStar,
  Ruler,
  Scale,
  Timer,
  UtensilsCrossed,
} from 'lucide-react'
import { motion } from 'framer-motion'
import type { Bucket } from '../lib/types'
import type { PeriodState } from '../hooks/usePeriod'
import {
  fmtHoursMin,
  num,
  paceDeltaLabel,
  paceLabel,
  paceToSeconds,
  signed,
  sleepDeltaLabel,
  sleepLabel,
} from '../lib/format'
import { Badge, fadeUp, stagger } from './ui'

type Tone = 'pos' | 'neg' | 'muted'

interface Kpi {
  label: string
  icon: LucideIcon
  value: string
  deltaText?: string
  deltaTone?: Tone
}

function tone(diff: number, higherGood: boolean): Tone {
  if (diff === 0) return 'muted'
  return diff > 0 === higherGood ? 'pos' : 'neg'
}

function buildKpis(cur: Bucket, prev: Bucket | null): Kpi[] {
  const kpis: Kpi[] = []

  // Latihan (jumlah sesi)
  kpis.push({
    label: 'Latihan',
    icon: Dumbbell,
    value: `${num(cur.workouts, 0)} sesi`,
    ...(prev
      ? { deltaText: `${signed(cur.workouts - prev.workouts, 0)} sesi`, deltaTone: tone(cur.workouts - prev.workouts, true) }
      : {}),
  })

  // Total Durasi -> nilai dalam JAM, selisih dalam MENIT
  kpis.push({
    label: 'Total Durasi',
    icon: Timer,
    value: fmtHoursMin(cur.totalDuration),
    ...(prev
      ? {
          deltaText: `${signed(cur.totalDuration - prev.totalDuration, 0)} mnt`,
          deltaTone: tone(cur.totalDuration - prev.totalDuration, true),
        }
      : {}),
  })

  // Jarak lari
  kpis.push({
    label: 'Jarak Lari',
    icon: Footprints,
    value: `${num(cur.runDistance, 1)} km`,
    ...(prev
      ? { deltaText: `${signed(cur.runDistance - prev.runDistance, 1)} km`, deltaTone: tone(cur.runDistance - prev.runDistance, true) }
      : {}),
  })

  // Pace (lebih kecil lebih baik)
  if (cur.avgPace !== null) {
    const cs = paceToSeconds(cur.avgPace)
    const ps = prev?.avgPace != null ? paceToSeconds(prev.avgPace) : null
    kpis.push({
      label: 'Pace',
      icon: Gauge,
      value: `${paceLabel(cur.avgPace)}/km`,
      ...(cs !== null && ps !== null
        ? { deltaText: paceDeltaLabel(cs - ps), deltaTone: tone(cs - ps, false) }
        : {}),
    })
  }

  // Tidur
  if (cur.avgSleep !== null) {
    kpis.push({
      label: 'Tidur',
      icon: MoonStar,
      value: sleepLabel(cur.avgSleep),
      ...(prev?.avgSleep != null
        ? { deltaText: sleepDeltaLabel(cur.avgSleep - prev.avgSleep), deltaTone: tone(cur.avgSleep - prev.avgSleep, true) }
        : {}),
    })
  }

  // Puasa (Fasting) — rata-rata durasi puasa dalam format jam
  if (cur.avgFasting !== null) {
    kpis.push({
      label: 'Puasa (Fasting)',
      icon: UtensilsCrossed,
      value: sleepLabel(cur.avgFasting),
      ...(prev?.avgFasting != null
        ? { deltaText: sleepDeltaLabel(cur.avgFasting - prev.avgFasting), deltaTone: tone(cur.avgFasting - prev.avgFasting, true) }
        : {}),
    })
  }

  // Resting HR (lebih kecil lebih baik)
  if (cur.avgRHR !== null) {
    kpis.push({
      label: 'Resting HR',
      icon: HeartPulse,
      value: `${num(cur.avgRHR, 0)} bpm`,
      ...(prev?.avgRHR != null
        ? { deltaText: `${signed(cur.avgRHR - prev.avgRHR, 0)} bpm`, deltaTone: tone(cur.avgRHR - prev.avgRHR, false) }
        : {}),
    })
  }

  // Tensi (systolik acuan, lebih kecil lebih baik)
  if (cur.avgSystolic !== null) {
    kpis.push({
      label: 'Tensi',
      icon: Activity,
      value: `${num(cur.avgSystolic, 0)}/${num(cur.avgDiastolic, 0)}`,
      ...(prev?.avgSystolic != null
        ? { deltaText: `${signed(cur.avgSystolic - prev.avgSystolic, 0)} mmHg`, deltaTone: tone(cur.avgSystolic - prev.avgSystolic, false) }
        : {}),
    })
  }

  // Lingkar pinggang (lebih kecil lebih baik)
  if (cur.avgWaist !== null) {
    kpis.push({
      label: 'Lingkar Pinggang',
      icon: Ruler,
      value: `${num(cur.avgWaist, 1)} cm`,
      ...(prev?.avgWaist != null
        ? { deltaText: `${signed(cur.avgWaist - prev.avgWaist, 1)} cm`, deltaTone: tone(cur.avgWaist - prev.avgWaist, false) }
        : {}),
    })
  }

  // Berat (lebih kecil lebih baik)
  if (cur.avgWeight !== null) {
    kpis.push({
      label: 'Berat',
      icon: Scale,
      value: `${num(cur.avgWeight, 1)} kg`,
      ...(prev?.avgWeight != null
        ? { deltaText: `${signed(cur.avgWeight - prev.avgWeight, 1)} kg`, deltaTone: tone(cur.avgWeight - prev.avgWeight, false) }
        : {}),
    })
  }

  return kpis
}

function KpiCard({ kpi }: { kpi: Kpi }) {
  const Icon = kpi.icon
  return (
    <motion.div
      variants={fadeUp}
      className="rounded-2xl border border-hairline bg-surface p-4 shadow-card"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-fg-muted">{kpi.label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 font-display text-2xl font-semibold leading-none text-fg">
        {kpi.value}
      </div>
      <div className="mt-2 h-5">
        {kpi.deltaText && kpi.deltaTone && (
          <Badge tone={kpi.deltaTone}>{kpi.deltaText}</Badge>
        )}
      </div>
    </motion.div>
  )
}

export function PeriodKpis({ period }: { period: PeriodState }) {
  if (!period.current) {
    return (
      <div className="rounded-2xl border border-dashed border-hairline bg-surface p-8 text-center text-sm text-fg-muted">
        Belum ada data untuk periode ini.
      </div>
    )
  }

  const kpis = buildKpis(period.current, period.previous)
  const note = period.previous
    ? `Dibandingkan dengan ${period.previous.label}`
    : 'Belum ada periode sebelumnya untuk dibandingkan'

  return (
    <div>
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5"
      >
        {kpis.map((k) => (
          <KpiCard key={k.label} kpi={k} />
        ))}
      </motion.div>
      <p className="mt-3 text-xs text-fg-muted">{note}</p>
    </div>
  )
}
