import type { PeriodMode, PeriodState } from '../hooks/usePeriod'

const MODES: { id: PeriodMode; label: string }[] = [
  { id: 'week', label: 'Minggu' },
  { id: 'month', label: 'Bulan' },
  { id: 'year', label: 'Tahun' },
  { id: 'all', label: 'Semua' },
]

export function PeriodControls({ period }: { period: PeriodState }) {
  const chips = [...period.list].reverse() // newest first
  return (
    <div className="space-y-3">
      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-hairline bg-canvas p-1">
        {MODES.map((m) => (
          <button
            key={m.id}
            onClick={() => period.setMode(m.id)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              period.mode === m.id
                ? 'bg-accent-strong text-white shadow-card'
                : 'text-fg-muted hover:text-fg'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {period.mode !== 'all' && chips.length > 1 && (
        <div className="flex flex-wrap gap-1.5">
          {chips.map((b) => (
            <button
              key={b.key}
              onClick={() => period.setKey(b.key)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                b.key === period.activeKey
                  ? 'border-accent-strong bg-accent-soft text-accent'
                  : 'border-hairline text-fg-muted hover:text-fg'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
