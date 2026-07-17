export type WorkoutType =
  | 'Rest'
  | 'Cardio'
  | 'Leg Day'
  | 'Triceps + Chest'
  | 'Biceps + Back'
  | 'Back + Chest'
  | 'Other'

export interface DayEntry {
  no: number | null
  date: string // ISO yyyy-mm-dd
  dateObj: Date
  body: string
  isWorkout: boolean
  workoutType: WorkoutType
  durationMin: number | null
  walk: boolean | null
  distanceKm: number | null
  paceMin: number | null
  bedTime: string
  wakeTime: string
  sleepHours: number | null
  rhr: number | null
  notes: string
  bpSystolic: number | null
  bpDiastolic: number | null
  bpRaw: string
  glucose: number | null
  cholesterol: number | null
  gout: number | null
  bloodTestRaw: string
  waistCm: number | null
  weightKg: number | null
  lastEat: string
  firstEat: string
  fastingHours: number | null
}

export type DataSource = 'live' | 'seed'
export type LoadStatus = 'loading' | 'ready' | 'error'

export interface Bucket {
  key: string
  label: string
  start: Date
  end: Date
  days: number
  workouts: number
  runSessions: number
  runDistance: number
  totalDuration: number
  avgDuration: number | null
  avgPace: number | null
  avgRHR: number | null
  avgWeight: number | null
  avgSystolic: number | null
  avgDiastolic: number | null
  avgSleep: number | null
  avgWaist: number | null
  avgFasting: number | null
}

export interface Summary {
  entries: number
  firstDate: Date | null
  lastDate: Date | null
  totalWorkouts: number
  restDays: number
  totalDuration: number
  runSessions: number
  runDistance: number
  avgPace: number | null
  avgSleep: number | null
  avgRHR: number | null
  latestWeight: number | null
  firstWeight: number | null
  weightChange: number | null
  avgWeight: number | null
  latestWaist: number | null
  waistChange: number | null
  avgSystolic: number | null
  avgDiastolic: number | null
  latestBP: { sys: number; dia: number } | null
  latestBloodTest: DayEntry | null
  workoutStreak: number
}
