import Papa from 'papaparse'
import type { DayEntry, WorkoutType } from './types'

// Only show data starting from this date (per user's requirement).
export const START_DATE = new Date(2026, 3, 1) // April 1, 2026

// Month names (English + Indonesian, full + common abbreviations).
const MONTHS: Record<string, number> = {
  jan: 0, january: 0, januari: 0,
  feb: 1, february: 1, februari: 1, pebruari: 1,
  mar: 2, march: 2, maret: 2, mrt: 2,
  apr: 3, april: 3,
  may: 4, mei: 4,
  jun: 5, june: 5, juni: 5,
  jul: 6, july: 6, juli: 6,
  aug: 7, august: 7, agu: 7, agt: 7, ags: 7, agustus: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9, okt: 9, oktober: 9,
  nov: 10, november: 10, nop: 10, nopember: 10,
  dec: 11, december: 11, des: 11, desember: 11,
}

function stripBom(s: string): string {
  return s.replace(/^\uFEFF/, '')
}

function norm(s: string): string {
  return stripBom(String(s ?? '')).trim().toLowerCase()
}

// Column aliases -> normalized header candidates.
const ALIASES: Record<string, string[]> = {
  no: ['no', 'no.', 'number', '#'],
  date: ['date', 'tanggal', 'tgl', 'day', 'hari'],
  body: ['body', 'workout', 'latihan', 'jenis', 'type', 'kategori'],
  duration: ['duration (min)', 'duration', 'durasi (min)', 'durasi', 'durasi (menit)'],
  walk: ['walk', 'jalan', 'walking'],
  distance: ['distance (km)', 'distance', 'jarak (km)', 'jarak'],
  pace: ['avgpace/km (min)', 'pace', 'avg pace', 'pace/km', 'pace (min)', 'pace/km (min)'],
  bed: ['bed time', 'bedtime', 'tidur', 'jam tidur', 'sleep', 'bed'],
  wake: ['wake', 'wake time', 'bangun', 'jam bangun', 'waketime'],
  rhr: ['resting heart rate', 'rhr', 'resting hr', 'detak jantung istirahat'],
  notes: ['notes', 'note', 'catatan', 'keterangan'],
  bp: ['blood pressure', 'tensi', 'tekanan darah', 'bp'],
  bloodtest: ['blood test', 'tes darah', 'lab', 'tes lab'],
  waist: ['waist (cm)', 'waist', 'lingkar pinggang (cm)', 'lingkar pinggang', 'pinggang (cm)', 'pinggang'],
  weight: ['weight (kg)', 'weight', 'berat badan (kg)', 'berat (kg)', 'berat badan', 'berat'],
  lasteat: ['last eat', 'lasteat', 'makan terakhir', 'jam makan terakhir', 'last meal', 'terakhir makan'],
  firsteat: ['first eat', 'firsteat', 'makan pertama', 'jam makan pertama', 'first meal', 'buka puasa', 'pertama makan'],
}

type HeaderMap = Partial<Record<keyof typeof ALIASES, number>>

function buildHeaderMap(headerRow: string[]): HeaderMap {
  const normalized = headerRow.map(norm)
  const map: HeaderMap = {}
  for (const field of Object.keys(ALIASES) as (keyof typeof ALIASES)[]) {
    const aliases = ALIASES[field]
    // exact match first
    let idx = normalized.findIndex((h) => aliases.includes(h))
    // then startsWith / contains
    if (idx === -1)
      idx = normalized.findIndex((h) => h && aliases.some((a) => h.startsWith(a)))
    if (idx === -1)
      idx = normalized.findIndex((h) => h && aliases.some((a) => h.includes(a)))
    if (idx !== -1) map[field] = idx
  }
  return map
}

// Find the row that looks like a header (contains a date-like column).
function detectHeaderRow(rows: string[][]): number {
  const limit = Math.min(rows.length, 15)
  for (let i = 0; i < limit; i++) {
    const cells = rows[i].map(norm)
    const nonEmpty = cells.filter(Boolean).length
    const hasDate = cells.some((c) =>
      ALIASES.date.some((a) => c === a || c.startsWith(a)),
    )
    if (hasDate && nonEmpty >= 3) return i
  }
  return 0
}

export function parseDate(raw: string): Date | null {
  const s = stripBom(String(raw ?? '')).trim()
  if (!s) return null

  // Google Sheets serial date (days since 1899-12-30) if a plain integer.
  if (/^\d{4,6}$/.test(s)) {
    const serial = parseInt(s, 10)
    if (serial >= 30000 && serial <= 80000) {
      const d = new Date(Date.UTC(1899, 11, 30) + serial * 86400000)
      return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
    }
  }

  // ISO: 2026-04-01 (optionally with time)
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
  if (m) return new Date(+m[1], +m[2] - 1, +m[3])

  // "Month D, YYYY" or "Month D YYYY" (English)
  m = s.match(/^([A-Za-z]+)\.?\s+(\d{1,2}),?\s+(\d{4})$/)
  if (m) {
    const mo = MONTHS[m[1].toLowerCase()]
    if (mo !== undefined) return new Date(+m[3], mo, +m[2])
  }

  // "D Month YYYY" (Indonesian / English), e.g. "1 April 2026"
  m = s.match(/^(\d{1,2})\s+([A-Za-z]+)\.?\s+(\d{4})$/)
  if (m) {
    const mo = MONTHS[m[2].toLowerCase()]
    if (mo !== undefined) return new Date(+m[3], mo, +m[1])
  }

  // Numeric slash/dot/dash: a/b/YYYY. Use >12 heuristic, default D/M (id-ID).
  m = s.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/)
  if (m) {
    let a = +m[1], b = +m[2]
    const y = +m[3]
    let day: number, mon: number
    if (a > 12) { day = a; mon = b }
    else if (b > 12) { mon = a; day = b }
    else { day = a; mon = b } // ambiguous -> assume D/M/Y
    return new Date(y, mon - 1, day)
  }

  // Last resort: native parser.
  const d = new Date(s)
  return Number.isNaN(d.getTime()) ? null : d
}

function toNumber(raw: string): number | null {
  if (raw === null || raw === undefined) return null
  const cleaned = String(raw).replace(/,/g, '.').replace(/[^0-9.\-]/g, '')
  if (!cleaned || cleaned === '.' || cleaned === '-') return null
  const n = parseFloat(cleaned)
  return Number.isNaN(n) ? null : n
}

function toBool(raw: string): boolean | null {
  const s = norm(raw)
  if (!s) return null
  if (['yes', 'y', 'true', 'ya', 'iya', '1', 'v', 'x', '\u2713'].includes(s)) return true
  if (['no', 'n', 'false', 'tidak', 'tdk', '0', '-'].includes(s)) return false
  return null
}

function timeToMinutes(raw: string): number | null {
  const s = String(raw ?? '').trim()
  if (!s) return null
  const m = s.match(/^(\d{1,2})[:.](\d{2})(?::\d{2})?\s*(AM|PM|am|pm)?/)
  if (!m) return null
  let h = +m[1]
  const min = +m[2]
  const ap = m[3]?.toUpperCase()
  if (ap === 'PM' && h !== 12) h += 12
  if (ap === 'AM' && h === 12) h = 0
  return h * 60 + min
}

// Fasting window from last meal (previous evening) to first meal (today).
// Mirrors the overnight logic used for sleep: if the last-eat time is at or
// after noon, treat it as the previous day. Values above 40h are ignored.
function fastingHours(lastEat: string, firstEat: string): number | null {
  const l = timeToMinutes(lastEat)
  const f = timeToMinutes(firstEat)
  if (l === null || f === null) return null
  let diff: number
  if (l >= 12 * 60) diff = f + 1440 - l
  else diff = f - l
  if (diff <= 0 || diff > 40 * 60) return null
  return diff / 60
}

function sleepHours(bed: string, wake: string): number | null {
  const b = timeToMinutes(bed)
  const w = timeToMinutes(wake)
  if (b === null || w === null) return null
  let diff: number
  if (b >= 12 * 60) diff = w + 1440 - b
  else diff = w - b
  if (diff <= 0 || diff > 16 * 60) return null
  return diff / 60
}

function parseBP(raw: string): { sys: number | null; dia: number | null } {
  const matches = [...String(raw ?? '').matchAll(/(\d{2,3})\s*\/\s*(\d{2,3})/g)]
  if (!matches.length) return { sys: null, dia: null }
  const sys = matches.map((m) => +m[1])
  const dia = matches.map((m) => +m[2])
  const avg = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length
  return { sys: Math.round(avg(sys)), dia: Math.round(avg(dia)) }
}

function parseBlood(raw: string, key: string): number | null {
  const re = new RegExp(key + '\\s*:?\\s*(\\d+(?:[.,]\\d+)?)', 'i')
  const m = String(raw ?? '').match(re)
  return m ? parseFloat(m[1].replace(',', '.')) : null
}

function classify(body: string): { type: WorkoutType; isWorkout: boolean } {
  const b = norm(body)
  if (!b) return { type: 'Other', isWorkout: false }
  if (b.includes('rest') || b.includes('istirahat') || b.includes('libur'))
    return { type: 'Rest', isWorkout: false }
  if (b.includes('cardio') || b.includes('kardio')) return { type: 'Cardio', isWorkout: true }
  if (b.includes('leg') || b.includes('kaki')) return { type: 'Leg Day', isWorkout: true }
  if (b.includes('tricep') || b.includes('chest') || b.includes('dada')) {
    if (b.includes('back') || b.includes('punggung')) return { type: 'Back + Chest', isWorkout: true }
    return { type: 'Triceps + Chest', isWorkout: true }
  }
  if (b.includes('bicep') || b.includes('back') || b.includes('punggung'))
    return { type: 'Biceps + Back', isWorkout: true }
  return { type: 'Other', isWorkout: true }
}

function endOfToday(): Date {
  const t = new Date()
  t.setHours(23, 59, 59, 999)
  return t
}

export interface ParseResult {
  entries: DayEntry[]
  headers: string[]
  totalDataRows: number
  dateColumnFound: boolean
  parsedDates: number
  droppedNoDate: number
  droppedBeforeStart: number
  droppedFuture: number
  looksLikeHtml: boolean
}

export function parseSheet(csvText: string): ParseResult {
  const text = stripBom(csvText ?? '')
  const looksLikeHtml = /^\s*<(?:!doctype|html|head|body)/i.test(text)

  const parsed = Papa.parse<string[]>(text, {
    header: false,
    skipEmptyLines: 'greedy',
  })
  const rows = (parsed.data || []).filter((r) => Array.isArray(r))

  const result: ParseResult = {
    entries: [],
    headers: [],
    totalDataRows: 0,
    dateColumnFound: false,
    parsedDates: 0,
    droppedNoDate: 0,
    droppedBeforeStart: 0,
    droppedFuture: 0,
    looksLikeHtml,
  }

  if (!rows.length || looksLikeHtml) return result

  const headerIdx = detectHeaderRow(rows)
  const headerRow = rows[headerIdx].map((c) => stripBom(String(c ?? '')).trim())
  result.headers = headerRow
  const hmap = buildHeaderMap(headerRow)
  result.dateColumnFound = hmap.date !== undefined
  if (hmap.date === undefined) return result

  const dataRows = rows.slice(headerIdx + 1)
  result.totalDataRows = dataRows.length
  const limit = endOfToday()
  const cell = (row: string[], field: keyof typeof ALIASES): string => {
    const i = hmap[field]
    return i === undefined ? '' : stripBom(String(row[i] ?? '')).trim()
  }

  for (const row of dataRows) {
    if (!row.some((c) => String(c ?? '').trim())) continue // skip blank line
    const dateObj = parseDate(cell(row, 'date'))
    if (!dateObj) { result.droppedNoDate++; continue }
    result.parsedDates++
    if (dateObj < START_DATE) { result.droppedBeforeStart++; continue }
    if (dateObj > limit) { result.droppedFuture++; continue }

    const body = cell(row, 'body')
    const { type, isWorkout } = classify(body)
    const bpRaw = cell(row, 'bp')
    const bp = parseBP(bpRaw)
    const bloodTestRaw = cell(row, 'bloodtest')
    const bedTime = cell(row, 'bed')
    const wakeTime = cell(row, 'wake')

    result.entries.push({
      no: toNumber(cell(row, 'no')),
      date: `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dateObj.getDate()).padStart(2, '0')}`,
      dateObj,
      body,
      isWorkout,
      workoutType: type,
      durationMin: toNumber(cell(row, 'duration')),
      walk: toBool(cell(row, 'walk')),
      distanceKm: toNumber(cell(row, 'distance')),
      paceMin: toNumber(cell(row, 'pace')),
      bedTime,
      wakeTime,
      sleepHours: sleepHours(bedTime, wakeTime),
      rhr: toNumber(cell(row, 'rhr')),
      notes: cell(row, 'notes'),
      bpSystolic: bp.sys,
      bpDiastolic: bp.dia,
      bpRaw,
      glucose: parseBlood(bloodTestRaw, 'Glucose') ?? parseBlood(bloodTestRaw, 'Glukosa'),
      cholesterol: parseBlood(bloodTestRaw, 'Cholesterol') ?? parseBlood(bloodTestRaw, 'Kolesterol'),
      gout: parseBlood(bloodTestRaw, 'Gout') ?? parseBlood(bloodTestRaw, 'Asam Urat'),
      bloodTestRaw,
      waistCm: toNumber(cell(row, 'waist')),
      weightKg: toNumber(cell(row, 'weight')),
      lastEat: cell(row, 'lasteat'),
      firstEat: cell(row, 'firsteat'),
      fastingHours: fastingHours(cell(row, 'lasteat'), cell(row, 'firsteat')),
    })
  }

  result.entries.sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime())
  return result
}

export function parseEntries(csvText: string): DayEntry[] {
  return parseSheet(csvText).entries
}
