import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { num, signed } from '../lib/format'

export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0 },
}

export const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.04 } },
}

export function Section({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <motion.section
      variants={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      className={className}
    >
      {children}
    </motion.section>
  )
}

export function SectionHeader({
  title,
  subtitle,
  icon: Icon,
  action,
}: {
  title: string
  subtitle?: string
  icon?: LucideIcon
  action?: ReactNode
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div className="flex items-center gap-2.5">
        {Icon && (
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-soft text-accent">
            <Icon className="h-[18px] w-[18px]" />
          </span>
        )}
        <div>
          <h2 className="font-display text-xl font-semibold leading-tight text-fg">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-fg-muted">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  )
}

export function Card({
  children,
  className = '',
  elevated = false,
}: {
  children: ReactNode
  className?: string
  elevated?: boolean
}) {
  return (
    <motion.div
      variants={fadeUp}
      className={`rounded-2xl border border-hairline ${
        elevated ? 'bg-elevated' : 'bg-surface'
      } p-4 shadow-card ${className}`}
    >
      {children}
    </motion.div>
  )
}

export function StatCard({
  label,
  value,
  unit,
  sub,
  icon: Icon,
  delta,
  deltaGood,
  accent = false,
}: {
  label: string
  value: string
  unit?: string
  sub?: string
  icon: LucideIcon
  delta?: number | null
  // for a delta, is a positive number "good" (green) or "bad" (red)?
  deltaGood?: boolean
  accent?: boolean
}) {
  const hasDelta = delta !== null && delta !== undefined && !Number.isNaN(delta) && delta !== 0
  const positive = (delta ?? 0) > 0
  const good = deltaGood === undefined ? positive : positive === deltaGood
  return (
    <motion.div
      variants={fadeUp}
      className={`rounded-2xl border border-hairline p-4 shadow-card ${
        accent ? 'bg-accent-soft' : 'bg-surface'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-fg-muted">{label}</span>
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-accent">
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-1">
        <span className="font-display text-2xl font-semibold leading-none text-fg">
          {value}
        </span>
        {unit && <span className="text-sm text-fg-muted">{unit}</span>}
      </div>
      <div className="mt-1.5 flex items-center gap-2">
        {hasDelta && (
          <span
            className={`text-xs font-semibold ${good ? 'text-pos' : 'text-neg'}`}
          >
            {signed(delta)}
          </span>
        )}
        {sub && <span className="text-xs text-fg-muted">{sub}</span>}
      </div>
    </motion.div>
  )
}

export function Badge({
  children,
  tone = 'muted',
}: {
  children: ReactNode
  tone?: 'muted' | 'pos' | 'neg' | 'accent'
}) {
  const tones: Record<string, string> = {
    muted: 'bg-canvas text-fg-muted border-hairline',
    pos: 'bg-pos/10 text-pos border-pos/20',
    neg: 'bg-neg/10 text-neg border-neg/20',
    accent: 'bg-accent-soft text-accent border-transparent',
  }
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  )
}

export function Loader({ label = 'Memuat data\u2026' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-fg-muted">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-hairline border-t-accent" />
      <p className="text-sm">{label}</p>
    </div>
  )
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-hairline bg-surface p-10 text-center">
      <p className="font-display text-lg text-fg">{title}</p>
      {hint && <p className="mx-auto mt-1 max-w-md text-sm text-fg-muted">{hint}</p>}
    </div>
  )
}

export function Metric({
  label,
  value,
}: {
  label: string
  value: string
}) {
  return (
    <div>
      <div className="text-xs text-fg-muted">{label}</div>
      <div className="mt-0.5 font-semibold text-fg">{value}</div>
    </div>
  )
}

export function ReferenceRow({
  label,
  value,
  unit,
  status,
}: {
  label: string
  value: number | null
  unit: string
  status: 'good' | 'warn' | 'bad' | 'na'
}) {
  const dot: Record<string, string> = {
    good: 'bg-pos',
    warn: 'bg-[color:var(--accent-strong)]',
    bad: 'bg-neg',
    na: 'bg-fg-muted/40',
  }
  return (
    <div className="flex items-center justify-between border-b border-hairline py-2 last:border-0">
      <span className="flex items-center gap-2 text-sm text-fg-muted">
        <span className={`h-2 w-2 rounded-full ${dot[status]}`} />
        {label}
      </span>
      <span className="text-sm font-semibold text-fg">
        {value === null ? '\u2014' : `${num(value, 1)} ${unit}`}
      </span>
    </div>
  )
}
