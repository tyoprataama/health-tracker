import { useCallback, useEffect, useRef, useState } from 'react'
import { parseEntries, parseSheet } from '../lib/parse'
import { SEED_CSV } from '../data/seed'
import type { DataSource, DayEntry, LoadStatus } from '../lib/types'

const SHEET_URL = (import.meta.env.VITE_SHEET_CSV_URL || '').trim()
const REFRESH_SECONDS = Number(import.meta.env.VITE_REFRESH_SECONDS || 0)

export interface HealthData {
  entries: DayEntry[]
  status: LoadStatus
  source: DataSource
  configured: boolean
  error: string | null
  hint: string | null
  lastUpdated: Date | null
  refresh: () => void
}

export function useHealthData(): HealthData {
  const [entries, setEntries] = useState<DayEntry[]>([])
  const [status, setStatus] = useState<LoadStatus>('loading')
  const [source, setSource] = useState<DataSource>('seed')
  const [error, setError] = useState<string | null>(null)
  const [hint, setHint] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)
  const nonce = useRef(0)

  const loadSeed = useCallback(() => {
    setEntries(parseEntries(SEED_CSV))
    setSource('seed')
    setLastUpdated(new Date())
  }, [])

  const load = useCallback(async () => {
    const id = ++nonce.current
    setStatus('loading')
    setError(null)
    setHint(null)

    if (!SHEET_URL) {
      loadSeed()
      setStatus('ready')
      return
    }

    let text = ''
    try {
      const url = SHEET_URL + (SHEET_URL.includes('?') ? '&' : '?') + '_t=' + Date.now()
      const res = await fetch(url, { cache: 'no-store' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      text = await res.text()
    } catch (e) {
      if (id !== nonce.current) return
      loadSeed()
      setError('Tidak bisa mengambil Sheet (jaringan/CORS).')
      setHint(
        'Pastikan link berasal dari File \u2192 Share \u2192 Publish to web \u2192 format CSV, dan diakhiri output=csv. Link "/edit" biasa tidak bisa dibaca.',
      )
      setStatus('error')
      return
    }

    if (id !== nonce.current) return
    const r = parseSheet(text)

    if (r.entries.length) {
      // Live data fully REPLACES seed data (no duplication).
      setEntries(r.entries)
      setSource('live')
      setLastUpdated(new Date())
      setStatus('ready')
      return
    }

    // Loaded but produced no usable rows -> explain precisely why.
    loadSeed()
    if (r.looksLikeHtml) {
      setError('Link mengembalikan halaman web, bukan CSV.')
      setHint('Sheet belum di-Publish to web sebagai CSV, atau butuh login. Ulangi File \u2192 Share \u2192 Publish to web \u2192 CSV.')
    } else if (!r.dateColumnFound) {
      setError('Kolom "Date" tidak ditemukan di sheet.')
      setHint(
        `Header yang terbaca: ${r.headers.filter(Boolean).slice(0, 10).join(', ') || '(kosong)'}. Pastikan ada kolom bernama "Date" (atau "Tanggal").`,
      )
    } else if (r.parsedDates === 0 && r.totalDataRows > 0) {
      setError('Format tanggal tidak dikenali.')
      setHint('Gunakan format tanggal seperti 2026-04-01 atau "1 April 2026". Hindari format teks yang tidak biasa.')
    } else if (r.droppedBeforeStart > 0 && r.droppedFuture + r.droppedBeforeStart >= r.parsedDates) {
      setError('Belum ada baris dengan tanggal mulai April 2026 s/d hari ini.')
      setHint(`Terbaca ${r.parsedDates} tanggal, tapi semua di luar rentang (sebelum Apr 2026 atau di masa depan).`)
    } else {
      setError('Sheet terbaca tetapi tidak ada data yang cocok.')
      setHint(`Baris data: ${r.totalDataRows}, tanggal valid: ${r.parsedDates}. Cek kembali isi kolom Date.`)
    }
    setStatus('error')
  }, [loadSeed])

  useEffect(() => {
    load()
    if (SHEET_URL && REFRESH_SECONDS > 0) {
      const t = setInterval(load, REFRESH_SECONDS * 1000)
      return () => clearInterval(t)
    }
  }, [load])

  return {
    entries,
    status,
    source,
    configured: Boolean(SHEET_URL),
    error,
    hint,
    lastUpdated,
    refresh: load,
  }
}
