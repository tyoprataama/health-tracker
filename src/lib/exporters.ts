import type { Bucket, DayEntry } from './types'
import { fmtDate, fmtHoursMin, num, paceLabel, sleepLabel } from './format'
import { monthlyBuckets } from './metrics'

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

const COLUMNS = [
  'Tanggal', 'Latihan', 'Durasi (min)', 'Jalan', 'Jarak (km)', 'Pace/km',
  'Tidur (jam)', 'Puasa (jam)', 'Bangun', 'RHR', 'Tensi', 'Tes Darah',
  'Pinggang (cm)', 'Berat (kg)', 'Catatan',
]

function toRow(e: DayEntry): (string | number)[] {
  return [
    fmtDate(e.dateObj),
    e.body || '-',
    e.durationMin ?? '',
    e.walk === null ? '' : e.walk ? 'Ya' : 'Tidak',
    e.distanceKm ?? '',
    e.paceMin !== null ? paceLabel(e.paceMin) : '',
    e.sleepHours !== null ? sleepLabel(e.sleepHours) : '',
    e.fastingHours !== null ? sleepLabel(e.fastingHours) : '',
    e.wakeTime || '',
    e.rhr ?? '',
    e.bpSystolic !== null ? `${e.bpSystolic}/${e.bpDiastolic}` : '',
    e.bloodTestRaw || '',
    e.waistCm ?? '',
    e.weightKg ?? '',
    e.notes || '',
  ]
}

// TOTAL row: totals carry a unit; duration total is shown in HOURS.
function totalRow(b: Bucket): (string | number)[] {
  return [
    'TOTAL',
    `${num(b.workouts, 0)} sesi`,
    fmtHoursMin(b.totalDuration),
    '',
    `${num(b.runDistance, 1)} km`,
    '', '', '', '', '', '', '', '', '',
    `${b.days} hari \u00b7 ${b.runSessions} lari`,
  ]
}

// RATA-RATA row: averages carry a unit; duration average stays in MINUTES.
function avgRow(b: Bucket): (string | number)[] {
  return [
    'RATA-RATA',
    '',
    b.avgDuration !== null ? `${num(b.avgDuration, 0)} mnt` : '',
    '',
    '',
    b.avgPace !== null ? `${paceLabel(b.avgPace)}/km` : '',
    b.avgSleep !== null ? sleepLabel(b.avgSleep) : '',
    b.avgFasting !== null ? sleepLabel(b.avgFasting) : '',
    '',
    b.avgRHR !== null ? `${num(b.avgRHR, 0)} bpm` : '',
    b.avgSystolic !== null ? `${num(b.avgSystolic, 0)}/${num(b.avgDiastolic, 0)} mmHg` : '',
    '',
    b.avgWaist !== null ? `${num(b.avgWaist, 1)} cm` : '',
    b.avgWeight !== null ? `${num(b.avgWeight, 1)} kg` : '',
    '',
  ]
}

export interface MonthGroup {
  key: string
  label: string
  bucket: Bucket
  entries: DayEntry[]
}

function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

export function groupByMonth(entries: DayEntry[]): MonthGroup[] {
  const bmap = new Map<string, Bucket>()
  for (const b of monthlyBuckets(entries)) bmap.set(b.key, b)
  const emap = new Map<string, DayEntry[]>()
  for (const e of entries) {
    const k = monthKey(e.dateObj)
    if (!emap.has(k)) emap.set(k, [])
    emap.get(k)!.push(e)
  }
  return [...emap.keys()]
    .sort()
    .map((k) => ({ key: k, label: bmap.get(k)?.label ?? k, bucket: bmap.get(k)!, entries: emap.get(k)! }))
}

// Scope options for the export menu: "Semua bulan" + each month (newest first).
export function exportScopes(entries: DayEntry[]): { key: string; label: string }[] {
  const months = monthlyBuckets(entries).map((b) => ({ key: b.key, label: b.label }))
  months.reverse()
  return [{ key: 'all', label: 'Semua bulan' }, ...months]
}

function scopedGroups(entries: DayEntry[], scope: string): MonthGroup[] {
  const all = groupByMonth(entries)
  return scope === 'all' ? all : all.filter((g) => g.key === scope)
}

function scopeSlug(scope: string): string {
  return scope === 'all' ? 'semua' : scope
}

const STAMP = () => new Date().toISOString().slice(0, 10)
const SUMMARY_FILL = 'FFE7EEF7'
const HEADER_FILL = 'FF3263A6'

export async function exportExcel(entries: DayEntry[], scope: string) {
  const ExcelJS = (await import('exceljs')).default
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Health Tracker')
  const groups = scopedGroups(entries, scope)

  groups.forEach((g) => {
    const title = ws.addRow([g.label])
    title.font = { bold: true, size: 13 }
    ws.mergeCells(title.number, 1, title.number, COLUMNS.length)

    const head = ws.addRow(COLUMNS)
    head.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    head.eachCell((c) => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HEADER_FILL } }
    })

    g.entries.forEach((e) => ws.addRow(toRow(e)))

    const tr = ws.addRow(totalRow(g.bucket))
    const ar = ws.addRow(avgRow(g.bucket))
    ;[tr, ar].forEach((r) => {
      r.font = { bold: true }
      r.eachCell((c) => {
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: SUMMARY_FILL } }
      })
    })
    ws.addRow([])
  })

  const widths = [16, 16, 12, 8, 11, 10, 11, 11, 9, 8, 12, 22, 12, 11, 30]
  widths.forEach((w, i) => (ws.getColumn(i + 1).width = w))

  const buf = await wb.xlsx.writeBuffer()
  downloadBlob(
    new Blob([buf], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
    `health-tracker-${scopeSlug(scope)}-${STAMP()}.xlsx`,
  )
}

export async function exportPdf(entries: DayEntry[], scope: string) {
  const { jsPDF } = await import('jspdf')
  const autoTable = (await import('jspdf-autotable')).default
  const doc = new jsPDF({ orientation: 'landscape' })
  const groups = scopedGroups(entries, scope)

  doc.setFontSize(16)
  doc.text('Health Tracker', 14, 15)
  doc.setFontSize(9)
  doc.setTextColor(120)
  doc.text(`Diekspor ${fmtDate(new Date())}`, 14, 21)

  const pageH = doc.internal.pageSize.getHeight()
  let y = 28

  groups.forEach((g) => {
    if (y > pageH - 34) {
      doc.addPage()
      y = 18
    }
    doc.setFontSize(12)
    doc.setTextColor(20)
    doc.text(g.label, 14, y)

    const dayCount = g.entries.length
    const body = [...g.entries.map(toRow), totalRow(g.bucket), avgRow(g.bucket)]

    autoTable(doc, {
      startY: y + 3,
      head: [COLUMNS],
      body: body as (string | number)[][],
      // Header (judul tabel) drawn once per month; continuation pages continue.
      showHead: 'firstPage',
      styles: { fontSize: 6.5, cellPadding: 1.3 },
      headStyles: { fillColor: [50, 99, 166], textColor: 255 },
      alternateRowStyles: { fillColor: [245, 246, 248] },
      margin: { left: 14, right: 14 },
      didParseCell: (d: any) => {
        if (d.section === 'body' && d.row.index >= dayCount) {
          d.cell.styles.fontStyle = 'bold'
          d.cell.styles.fillColor = [231, 238, 247]
        }
      },
    })
    y = (doc as any).lastAutoTable.finalY + 10
  })

  doc.save(`health-tracker-${scopeSlug(scope)}-${STAMP()}.pdf`)
}

export async function exportDocx(entries: DayEntry[], scope: string) {
  const docx = await import('docx')
  const { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, HeadingLevel, WidthType } = docx
  const groups = scopedGroups(entries, scope)

  const mkRow = (cells: (string | number)[], size = 14, fill?: string, bold = false) =>
    new TableRow({
      children: cells.map(
        (v) =>
          new TableCell({
            shading: fill ? { fill } : undefined,
            children: [new Paragraph({ children: [new TextRun({ text: String(v ?? ''), size, bold })] })],
          }),
      ),
    })

  const children: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [
    new Paragraph({ text: 'Health Tracker', heading: HeadingLevel.HEADING_1 }),
    new Paragraph({ text: `Diekspor ${fmtDate(new Date())}` }),
  ]

  for (const g of groups) {
    children.push(new Paragraph({ text: g.label, heading: HeadingLevel.HEADING_2 }))
    const headerRow = new TableRow({
      children: COLUMNS.map(
        (c) =>
          new TableCell({
            shading: { fill: '3263A6' },
            children: [new Paragraph({ children: [new TextRun({ text: c, bold: true, color: 'FFFFFF', size: 15 })] })],
          }),
      ),
    })
    const dayRows = g.entries.map((e) => mkRow(toRow(e)))
    const tRow = mkRow(totalRow(g.bucket), 15, 'E7EEF7', true)
    const aRow = mkRow(avgRow(g.bucket), 15, 'E7EEF7', true)
    children.push(
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, ...dayRows, tRow, aRow],
      }),
    )
    children.push(new Paragraph({ text: '' }))
  }

  const doc = new Document({ sections: [{ children }] })
  const blob = await Packer.toBlob(doc)
  downloadBlob(blob, `health-tracker-${scopeSlug(scope)}-${STAMP()}.docx`)
}

export type ExportFormat = 'xlsx' | 'pdf' | 'docx'

export async function runExport(
  format: ExportFormat,
  entries: DayEntry[],
  scope = 'all',
): Promise<void> {
  if (format === 'xlsx') return exportExcel(entries, scope)
  if (format === 'pdf') return exportPdf(entries, scope)
  return exportDocx(entries, scope)
}
