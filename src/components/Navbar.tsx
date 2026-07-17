import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity,
  LayoutDashboard,
  Moon,
  RefreshCw,
  Sun,
  Table2,
} from 'lucide-react'
import { useTheme } from '../lib/theme'
import { ExportMenu } from './ExportMenu'
import type { DayEntry } from '../lib/types'

const links = [
  { to: '/', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/log', label: 'Riwayat', icon: Table2, end: false },
]

export function Navbar({
  entries,
  onRefresh,
  refreshing,
}: {
  entries: DayEntry[]
  onRefresh: () => void
  refreshing: boolean
}) {
  const { dark, toggle } = useTheme()
  return (
    <div className="sticky top-0 z-40 px-3 pt-3 sm:px-4 sm:pt-4">
      <div className="mx-auto max-w-content">
        <nav className="glass-surface flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 shadow-glass sm:px-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent-strong text-white">
              <Activity className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="font-display text-base font-semibold text-fg">
                Health Tracker
              </div>
              <div className="hidden text-[11px] text-fg-muted sm:block">
                Progress workout &amp; diet
              </div>
            </div>
          </div>

          <div className="hidden items-center gap-1 rounded-full border border-hairline bg-canvas/50 p-1 md:flex">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    isActive ? 'text-white' : 'text-fg-muted hover:text-fg'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-accent-strong"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                      />
                    )}
                    <l.icon className="h-4 w-4" />
                    {l.label}
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onRefresh}
              title="Muat ulang data"
              className="grid h-9 w-9 place-items-center rounded-full border border-hairline text-fg-muted transition hover:text-fg"
            >
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={toggle}
              title="Ganti tema"
              className="grid h-9 w-9 place-items-center rounded-full border border-hairline text-fg-muted transition hover:text-fg"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <ExportMenu entries={entries} />
          </div>
        </nav>
      </div>
    </div>
  )
}

export function MobileTabBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 md:hidden">
      <div className="mx-auto max-w-content">
        <div className="glass-surface flex items-center justify-around rounded-2xl p-1.5 shadow-glass">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition ${
                  isActive ? 'text-accent' : 'text-fg-muted'
                }`
              }
            >
              <l.icon className="h-5 w-5" />
              {l.label}
            </NavLink>
          ))}
        </div>
      </div>
    </div>
  )
}
