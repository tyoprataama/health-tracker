import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Dumbbell,
  Footprints,
  Gauge,
  HeartPulse,
  Scale,
  TrendingUp,
  Droplet,
  UtensilsCrossed,
} from 'lucide-react'
import type { HealthData } from '../hooks/useHealthData'
import { summarize, weeklyBuckets } from '../lib/metrics'
import { fmtDate } from '../lib/format'
import { usePeriod } from '../hooks/usePeriod'
import { BLOOD_MARKERS, bloodStatus, markerValue } from '../config/health'
import { Card, ReferenceRow, Section, SectionHeader, fadeUp } from '../components/ui'
import {
  BloodTestChart,
  BpChart,
  ChartCard,
  FastingChart,
  RhrChart,
  RunChart,
  WeightChart,
  WorkoutChart,
} from '../components/charts'
import { PeriodControls } from '../components/PeriodControls'
import { PeriodKpis } from '../components/PeriodKpis'
import { DataTable } from '../components/DataTable'
import { DataStatusBanner } from '../components/DataStatusBanner'
import { motion } from 'framer-motion'

export function Dashboard({ data }: { data: HealthData }) {
  const { entries } = data
  const s = useMemo(() => summarize(entries), [entries])
  const period = usePeriod(entries, 'month')
  const view = period.filtered
  const weekly = useMemo(() => weeklyBuckets(view), [view])
  const recent = useMemo(() => entries.slice(-8), [entries])

  const range =
    s.firstDate && s.lastDate ? `${fmtDate(s.firstDate)} \u2013 ${fmtDate(s.lastDate)}` : ''

  const scopeLabel =
    period.mode === 'all' ? 'seluruh data' : period.current ? period.current.label : ''

  return (
    <div className="space-y-8">
      {/* Hero */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="space-y-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            Progress Kesehatan
          </h1>
          <p className="text-sm text-fg-muted">
            {s.entries} hari tercatat · {range}
          </p>
        </div>
        <DataStatusBanner data={data} />
      </motion.div>

      {/* Unified summary: period picker + KPIs with deltas */}
      <Section>
        <SectionHeader
          title="Ringkasan"
          subtitle="Pilih rentang waktu — seluruh KPI dibandingkan dengan periode sebelumnya"
          icon={Gauge}
        />
        <div className="mb-4">
          <PeriodControls period={period} />
        </div>
        <PeriodKpis period={period} />
      </Section>

      {/* Trends follow the selected period */}
      <Section>
        <SectionHeader title="Tren" subtitle={`Perkembangan \u00b7 ${scopeLabel}`} icon={TrendingUp} />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <ChartCard title="Berat Badan" subtitle="kg" icon={Scale}>
            <WeightChart entries={view} />
          </ChartCard>
          <ChartCard title="Resting Heart Rate" subtitle="bpm" icon={HeartPulse}>
            <RhrChart entries={view} />
          </ChartCard>
          <ChartCard title="Tensi Darah" subtitle="sistolik / diastolik (mmHg)" icon={Activity}>
            <BpChart entries={view} />
          </ChartCard>
          <ChartCard title="Jarak & Pace Lari" subtitle="km & menit/km" icon={Footprints}>
            <RunChart entries={view} />
          </ChartCard>
          <ChartCard title="Frekuensi & Durasi Latihan" subtitle="per minggu" icon={Dumbbell}>
            <WorkoutChart buckets={weekly} />
          </ChartCard>
          <ChartCard title="Durasi Puasa" subtitle="jam per hari" icon={UtensilsCrossed}>
            <FastingChart entries={view} />
          </ChartCard>
        </div>
      </Section>

      {/* Blood test: full history trend + latest values vs thresholds */}
      <Section>
        <SectionHeader
          title="Tes Darah"
          subtitle="Seluruh riwayat & nilai terbaru vs ambang di src/config/health.ts"
          icon={Droplet}
        />
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          <ChartCard title="Tren Tes Darah" subtitle="glukosa, kolesterol, asam urat" icon={Droplet}>
            <BloodTestChart entries={entries} />
          </ChartCard>
          <BloodTestCard latest={s.latestBloodTest} />
        </div>
      </Section>

      {/* Recent log */}
      <Section>
        <SectionHeader
          title="Aktivitas Terbaru"
          subtitle="8 hari terakhir"
          icon={Activity}
          action={
            <Link
              to="/log"
              className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:brightness-110"
            >
              Lihat semua <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
        <DataTable entries={recent} compact />
      </Section>
    </div>
  )
}

function BloodTestCard({ latest }: { latest: ReturnType<typeof summarize>['latestBloodTest'] }) {
  return (
    <Card>
      <div className="mb-3 flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent">
          <Droplet className="h-4 w-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-fg">Hasil Terbaru</h3>
          <p className="text-xs text-fg-muted">{latest ? fmtDate(latest.dateObj) : 'Belum ada data'}</p>
        </div>
      </div>
      <div className="px-1">
        {BLOOD_MARKERS.map((m) => (
          <ReferenceRow
            key={m.key}
            label={m.label}
            value={markerValue(latest, m)}
            unit={m.unit}
            status={bloodStatus(markerValue(latest, m), m)}
          />
        ))}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-fg-muted">
        Hijau = normal, kuning = perlu perhatian, merah = tinggi. Ambang bisa kamu ubah di
        <code> src/config/health.ts</code> — bukan diagnosis medis.
      </p>
    </Card>
  )
}
