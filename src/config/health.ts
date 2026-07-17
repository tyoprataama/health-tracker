import type { DayEntry } from '../lib/types'

// Editable blood-test thresholds. Change the numbers to match your doctor's
// guidance — this is not medical advice.
export interface BloodMarker {
  key: 'glucose' | 'cholesterol' | 'gout'
  label: string
  unit: string
  warn: number // >= warn -> "perhatian" (yellow)
  bad: number // >= bad  -> "tinggi" (red)
}

export const BLOOD_MARKERS: BloodMarker[] = [
  { key: 'glucose', label: 'Glukosa', unit: 'mg/dL', warn: 100, bad: 126 },
  { key: 'cholesterol', label: 'Kolesterol', unit: 'mg/dL', warn: 200, bad: 240 },
  { key: 'gout', label: 'Asam Urat (Gout)', unit: 'mg/dL', warn: 7, bad: 8 },
]

export type BloodStatus = 'good' | 'warn' | 'bad' | 'na'

export function bloodStatus(value: number | null, marker: BloodMarker): BloodStatus {
  if (value === null || value === undefined || Number.isNaN(value)) return 'na'
  if (value >= marker.bad) return 'bad'
  if (value >= marker.warn) return 'warn'
  return 'good'
}

export function markerValue(entry: DayEntry | null | undefined, marker: BloodMarker): number | null {
  if (!entry) return null
  return entry[marker.key] ?? null
}
