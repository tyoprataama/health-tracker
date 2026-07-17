import { Table2 } from 'lucide-react'
import type { HealthData } from '../hooks/useHealthData'
import { DataTable } from '../components/DataTable'
import { DataStatusBanner } from '../components/DataStatusBanner'
import { ExportMenu } from '../components/ExportMenu'
import { Section, SectionHeader } from '../components/ui'
import { motion } from 'framer-motion'
import { fadeUp } from '../components/ui'

export function LogPage({ data }: { data: HealthData }) {
  return (
    <div className="space-y-6">
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="space-y-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-fg">
          Riwayat Lengkap
        </h1>
        <p className="text-sm text-fg-muted">
          Semua catatan harian sejak April 2026 ({data.entries.length} hari).
        </p>
        <DataStatusBanner data={data} />
      </motion.div>

      <Section>
        <SectionHeader
          title="Data Harian"
          icon={Table2}
          action={<ExportMenu entries={data.entries} />}
        />
        <DataTable entries={data.entries} />
      </Section>
    </div>
  )
}
