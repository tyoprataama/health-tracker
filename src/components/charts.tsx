import { useMemo } from 'react'
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { useTheme } from '../lib/theme'
import { fmtDateShort, num, paceLabel } from '../lib/format'
import type { Bucket, DayEntry } from '../lib/types'
import { fadeUp } from './ui'

function palette(dark: boolean) {
  return dark
    ? {
        grid: 'rgba(255,255,255,0.10)',
        axis: 'rgba(255,255,255,0.55)',
        blue: '#5E9FE8',
        green: '#72BC8F',
        orange: '#DE9255',
        red: '#E97366',
        purple: '#BF8EDA',
        tooltipBg: '#202020',
        tooltipBorder: 'rgba(255,255,255,0.14)',
        text: '#ffffff',
      }
    : {
        grid: '#E6E5E3',
        axis: '#7D7A75',
        blue: '#2783DE',
        green: '#46A171',
        orange: '#D5803B',
        red: '#E56458',
        purple: '#8B5FBF',
        tooltipBg: '#ffffff',
        tooltipBorder: 'rgba(12,17,27,0.10)',
        text: '#0c111b',
      }
}

function useColors() {
  const { dark } = useTheme()
  return useMemo(() => palette(dark), [dark])
}

export function ChartCard({
  title,
  subtitle,
  icon: Icon,
  children,
  right,
}: {
  title: string
  subtitle?: string
  icon?: LucideIcon
  children: React.ReactNode
  right?: React.ReactNode
}) {
  return (
    <motion.div
      variants={fadeUp}
      className="rounded-2xl border border-hairline bg-surface p-4 shadow-card"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {Icon && (
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent">
              <Icon className="h-4 w-4" />
            </span>
          )}
          <div>
            <h3 className="text-sm font-semibold text-fg">{title}</h3>
            {subtitle && <p className="text-xs text-fg-muted">{subtitle}</p>}
          </div>
        </div>
        {right}
      </div>
      <div className="h-64 w-full">{children}</div>
    </motion.div>
  )
}

function TooltipBox({
  active,
  payload,
  label,
  colors,
  unit,
}: any) {
  if (!active || !payload || !payload.length) return null
  return (
    <div
      style={{
        background: colors.tooltipBg,
        border: `1px solid ${colors.tooltipBorder}`,
        color: colors.text,
      }}
      className="rounded-xl px-3 py-2 text-xs shadow-glass"
    >
      <div className="mb-1 font-semibold">{label}</div>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ background: p.color }}
          />
          <span className="opacity-70">{p.name}:</span>
          <span className="font-semibold">
            {p.name.toLowerCase().includes('pace')
              ? paceLabel(p.value)
              : num(p.value, 1)}
            {unit ? ` ${unit}` : ''}
          </span>
        </div>
      ))}
    </div>
  )
}

const axisProps = (colors: ReturnType<typeof palette>) => ({
  stroke: colors.axis,
  tick: { fill: colors.axis, fontSize: 11 },
  tickLine: false,
  axisLine: { stroke: colors.grid },
})

export function WeightChart({ entries }: { entries: DayEntry[] }) {
  const colors = useColors()
  const data = entries
    .filter((e) => e.weightKg !== null)
    .map((e) => ({ label: fmtDateShort(e.dateObj), Berat: e.weightKg }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <defs>
          <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colors.blue} stopOpacity={0.28} />
            <stop offset="100%" stopColor={colors.blue} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={colors.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(colors)} minTickGap={24} />
        <YAxis domain={['dataMin - 1', 'dataMax + 1']} {...axisProps(colors)} width={44} />
        <Tooltip content={<TooltipBox colors={colors} unit="kg" />} />
        <Area type="monotone" dataKey="Berat" stroke="none" fill="url(#wg)" />
        <Line
          type="monotone"
          dataKey="Berat"
          stroke={colors.blue}
          strokeWidth={2.4}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function RhrChart({ entries }: { entries: DayEntry[] }) {
  const colors = useColors()
  const data = entries
    .filter((e) => e.rhr !== null)
    .map((e) => ({ label: fmtDateShort(e.dateObj), RHR: e.rhr }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke={colors.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(colors)} minTickGap={24} />
        <YAxis domain={['dataMin - 3', 'dataMax + 3']} {...axisProps(colors)} width={44} />
        <Tooltip content={<TooltipBox colors={colors} unit="bpm" />} />
        <Line
          type="monotone"
          dataKey="RHR"
          stroke={colors.green}
          strokeWidth={2.4}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function BpChart({ entries }: { entries: DayEntry[] }) {
  const colors = useColors()
  const data = entries
    .filter((e) => e.bpSystolic !== null)
    .map((e) => ({
      label: fmtDateShort(e.dateObj),
      Sistolik: e.bpSystolic,
      Diastolik: e.bpDiastolic,
    }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke={colors.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(colors)} minTickGap={20} />
        <YAxis domain={[50, 160]} {...axisProps(colors)} width={44} />
        <Tooltip content={<TooltipBox colors={colors} unit="mmHg" />} />
        <Legend wrapperStyle={{ fontSize: 11, color: colors.axis }} />
        <Line type="monotone" dataKey="Sistolik" stroke={colors.red} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
        <Line type="monotone" dataKey="Diastolik" stroke={colors.blue} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function RunChart({ entries }: { entries: DayEntry[] }) {
  const colors = useColors()
  const data = entries
    .filter((e) => (e.distanceKm ?? 0) > 0)
    .map((e) => ({
      label: fmtDateShort(e.dateObj),
      Jarak: e.distanceKm,
      Pace: e.paceMin,
    }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke={colors.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(colors)} minTickGap={18} />
        <YAxis yAxisId="left" {...axisProps(colors)} width={40} />
        <YAxis yAxisId="right" orientation="right" {...axisProps(colors)} width={40} />
        <Tooltip content={<TooltipBox colors={colors} />} />
        <Legend wrapperStyle={{ fontSize: 11, color: colors.axis }} />
        <Bar yAxisId="left" dataKey="Jarak" fill={colors.blue} radius={[4, 4, 0, 0]} maxBarSize={26} />
        <Line yAxisId="right" type="monotone" dataKey="Pace" stroke={colors.orange} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function WorkoutChart({ buckets }: { buckets: Bucket[] }) {
  const colors = useColors()
  const data = buckets.map((b) => ({
    label: b.label,
    Latihan: b.workouts,
    'Durasi rata2': b.avgDuration ? Math.round(b.avgDuration) : 0,
  }))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke={colors.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(colors)} minTickGap={8} />
        <YAxis yAxisId="left" {...axisProps(colors)} width={30} allowDecimals={false} />
        <YAxis yAxisId="right" orientation="right" {...axisProps(colors)} width={34} />
        <Tooltip content={<TooltipBox colors={colors} />} />
        <Legend wrapperStyle={{ fontSize: 11, color: colors.axis }} />
        <Bar yAxisId="left" dataKey="Latihan" fill={colors.green} radius={[4, 4, 0, 0]} maxBarSize={30} />
        <Line yAxisId="right" type="monotone" dataKey="Durasi rata2" stroke={colors.purple} strokeWidth={2.2} dot={false} activeDot={{ r: 4 }} />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function FastingChart({ entries }: { entries: DayEntry[] }) {
  const colors = useColors()
  const data = entries
    .filter((e) => e.fastingHours !== null)
    .map((e) => ({ label: fmtDateShort(e.dateObj), Puasa: e.fastingHours }))
  if (!data.length) {
    return (
      <div className="flex h-full items-center justify-center text-center text-xs text-fg-muted">
        Belum ada data puasa. Tambahkan kolom “Last Eat” &amp; “First Eat” di Sheet.
      </div>
    )
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <defs>
          <linearGradient id="fg-fast" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colors.orange} stopOpacity={0.28} />
            <stop offset="100%" stopColor={colors.orange} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={colors.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(colors)} minTickGap={20} />
        <YAxis domain={[0, 'dataMax + 2']} {...axisProps(colors)} width={40} unit="j" />
        <Tooltip content={<TooltipBox colors={colors} unit="jam" />} />
        <Area type="monotone" dataKey="Puasa" stroke="none" fill="url(#fg-fast)" connectNulls />
        <Line
          type="monotone"
          dataKey="Puasa"
          stroke={colors.orange}
          strokeWidth={2.4}
          dot={{ r: 3 }}
          activeDot={{ r: 4 }}
          connectNulls
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

export function BloodTestChart({ entries }: { entries: DayEntry[] }) {
  const colors = useColors()
  const data = entries
    .filter((e) => e.glucose !== null || e.cholesterol !== null || e.gout !== null)
    .map((e) => ({
      label: fmtDateShort(e.dateObj),
      Glukosa: e.glucose,
      Kolesterol: e.cholesterol,
      'Asam Urat': e.gout,
    }))
  if (!data.length) {
    return (
      <div className="flex h-full items-center justify-center text-center text-xs text-fg-muted">
        Belum ada data tes darah.
      </div>
    )
  }
  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid stroke={colors.grid} vertical={false} />
        <XAxis dataKey="label" {...axisProps(colors)} minTickGap={20} />
        <YAxis yAxisId="left" domain={['dataMin - 15', 'dataMax + 15']} {...axisProps(colors)} width={40} />
        <YAxis yAxisId="right" orientation="right" domain={[0, 12]} {...axisProps(colors)} width={30} />
        <Tooltip content={<TooltipBox colors={colors} />} />
        <Legend wrapperStyle={{ fontSize: 11, color: colors.axis }} />
        <Line yAxisId="left" type="monotone" dataKey="Glukosa" stroke={colors.green} strokeWidth={2.2} dot={{ r: 3 }} connectNulls />
        <Line yAxisId="left" type="monotone" dataKey="Kolesterol" stroke={colors.blue} strokeWidth={2.2} dot={{ r: 3 }} connectNulls />
        <Line yAxisId="right" type="monotone" dataKey="Asam Urat" stroke={colors.purple} strokeWidth={2.2} dot={{ r: 3 }} connectNulls />
      </ComposedChart>
    </ResponsiveContainer>
  )
}
