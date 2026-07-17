const MONTHS_ID = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
]
const MONTHS_ID_LONG = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

export function fmtDate(d: Date): string {
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`
}

export function fmtDateShort(d: Date): string {
  return `${d.getDate()} ${MONTHS_ID[d.getMonth()]}`
}

export function fmtMonthLong(d: Date): string {
  return `${MONTHS_ID_LONG[d.getMonth()]} ${d.getFullYear()}`
}

export function fmtMonthShort(d: Date): string {
  return `${MONTHS_ID[d.getMonth()]} ${d.getFullYear()}`
}

export function num(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '\u2014'
  return v.toLocaleString('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  })
}

export function paceLabel(v: number | null | undefined): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '\u2014'
  const mins = Math.floor(v)
  const secs = Math.round((v - mins) * 100) // sheet stores min.dec e.g. 9.44
  const ss = secs.toString().padStart(2, '0')
  return `${mins}:${ss}`
}

export function sleepLabel(hours: number | null | undefined): string {
  if (hours === null || hours === undefined || Number.isNaN(hours)) return '\u2014'
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  return `${h}j ${m}m`
}

// Render a total number of MINUTES as an hours+minutes label, e.g. 508 -> "8j 28m".
export function fmtHoursMin(minutes: number | null | undefined): string {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return '\u2014'
  const total = Math.round(minutes)
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h <= 0) return `${m}m`
  return `${h}j ${m}m`
}

export function signed(v: number | null | undefined, digits = 1): string {
  if (v === null || v === undefined || Number.isNaN(v)) return '\u2014'
  const s = num(Math.abs(v), digits)
  if (v > 0) return `+${s}`
  if (v < 0) return `-${s}`
  return s
}

// Convert pace stored as min.dec (e.g. 9.44 = 9m44s) into total seconds.
export function paceToSeconds(v: number | null | undefined): number | null {
  if (v === null || v === undefined || Number.isNaN(v)) return null
  const m = Math.floor(v)
  const s = Math.round((v - m) * 100)
  return m * 60 + s
}

// Signed pace difference (in seconds) rendered as +/-m:ss.
export function paceDeltaLabel(deltaSeconds: number | null | undefined): string {
  if (deltaSeconds === null || deltaSeconds === undefined || Number.isNaN(deltaSeconds))
    return '\u2014'
  const sign = deltaSeconds > 0 ? '+' : deltaSeconds < 0 ? '-' : ''
  const a = Math.abs(Math.round(deltaSeconds))
  const m = Math.floor(a / 60)
  const s = a % 60
  return `${sign}${m}:${s.toString().padStart(2, '0')}`
}

// Signed sleep difference (in hours) rendered as +/-Xj Ym.
export function sleepDeltaLabel(deltaHours: number | null | undefined): string {
  if (deltaHours === null || deltaHours === undefined || Number.isNaN(deltaHours))
    return '\u2014'
  const sign = deltaHours > 0 ? '+' : deltaHours < 0 ? '-' : ''
  const a = Math.abs(deltaHours)
  const h = Math.floor(a)
  const m = Math.round((a - h) * 60)
  return h > 0 ? `${sign}${h}j ${m}m` : `${sign}${m}m`
}
