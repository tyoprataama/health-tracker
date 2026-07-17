import { AlertTriangle, CheckCircle2, Database } from 'lucide-react'
import type { HealthData } from '../hooks/useHealthData'
import { fmtDate } from '../lib/format'

export function DataStatusBanner({ data }: { data: HealthData }) {
  const { source, configured, error, hint, lastUpdated } = data

  if (source === 'live') {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-pos/20 bg-pos/10 px-3 py-2 text-xs text-fg">
        <CheckCircle2 className="h-4 w-4 text-pos" />
        <span className="font-medium text-pos">Terhubung ke Google Sheet</span>
        <span className="text-fg-muted">
          {lastUpdated &&
            `\u2022 diperbarui ${lastUpdated.toLocaleTimeString('id-ID', {
              hour: '2-digit',
              minute: '2-digit',
            })}`}
        </span>
      </div>
    )
  }

  if (configured && error) {
    return (
      <div className="flex items-start gap-2 rounded-xl border border-neg/20 bg-neg/10 px-3 py-2.5 text-xs text-fg">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-neg" />
        <div className="space-y-1">
          <div>
            <span className="font-semibold text-neg">{error}</span>{' '}
            <span className="text-fg-muted">Sementara menampilkan data cadangan.</span>
          </div>
          {hint && <div className="text-fg-muted">{hint}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-2 rounded-xl border border-hairline bg-surface px-3 py-2 text-xs text-fg-muted">
      <Database className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
      <span>
        Menampilkan <span className="font-medium text-fg">data cadangan</span> (contoh). Tambahkan
        link Google Sheet di <code className="rounded bg-canvas px-1">VITE_SHEET_CSV_URL</code> pada file{' '}
        <code className="rounded bg-canvas px-1">.env</code> untuk data live.
        {lastUpdated && <span className="ml-1">• {fmtDate(lastUpdated)}</span>}
      </span>
    </div>
  )
}
