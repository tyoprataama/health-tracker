import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, FileSpreadsheet, FileText, FileType2, Loader2, ChevronDown } from 'lucide-react'
import { exportScopes, runExport, type ExportFormat } from '../lib/exporters'
import type { DayEntry } from '../lib/types'

const ITEMS: { format: ExportFormat; label: string; icon: typeof FileText }[] = [
  { format: 'xlsx', label: 'Excel (.xlsx)', icon: FileSpreadsheet },
  { format: 'pdf', label: 'PDF (.pdf)', icon: FileText },
  { format: 'docx', label: 'Word (.docx)', icon: FileType2 },
]

export function ExportMenu({ entries }: { entries: DayEntry[] }) {
  const [open, setOpen] = useState(false)
  const [scope, setScope] = useState('all')
  const [busy, setBusy] = useState<ExportFormat | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  const scopes = useMemo(() => exportScopes(entries), [entries])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  async function handle(format: ExportFormat) {
    try {
      setBusy(format)
      await runExport(format, entries, scope)
      setOpen(false)
    } catch (e) {
      alert(
        'Gagal mengekspor. Pastikan paket export sudah terpasang (npm install).\n' +
          (e instanceof Error ? e.message : ''),
      )
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        disabled={!entries.length}
        className="inline-flex items-center gap-2 rounded-full border border-hairline px-3.5 py-2 text-sm font-medium text-fg-muted transition hover:text-fg disabled:opacity-50"
      >
        <Download className="h-4 w-4" />
        <span className="hidden sm:inline">Export</span>
        <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-hairline bg-elevated p-3 shadow-glass"
          >
            <label className="mb-1 block text-xs font-medium text-fg-muted">Rentang</label>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              className="mb-3 w-full rounded-lg border border-hairline bg-canvas px-2.5 py-2 text-sm outline-none focus:border-accent-strong focus:ring-2 focus:ring-accent-strong/25"
            >
              {scopes.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
            <p className="mb-1.5 text-xs font-medium text-fg-muted">Format</p>
            <div className="space-y-1">
              {ITEMS.map(({ format, label, icon: Icon }) => (
                <button
                  key={format}
                  onClick={() => handle(format)}
                  disabled={busy !== null}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-fg transition hover:bg-accent-soft disabled:opacity-50"
                >
                  {busy === format ? (
                    <Loader2 className="h-4 w-4 animate-spin text-accent" />
                  ) : (
                    <Icon className="h-4 w-4 text-accent" />
                  )}
                  {label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-fg-muted">
              Tiap bulan punya baris Total (durasi dalam jam) &amp; Rata-rata (durasi dalam menit) lengkap dengan satuan.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
