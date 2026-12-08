import type { Metadata } from 'next'
import { getParkingPageData } from '@/lib/parking-data'
import { AutoRefresh } from '@/components/auto-refresh'
import { SimulatorPanel } from './simulator-panel'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Сенсор симуляторы', robots: { index: false, follow: false } }

export default async function SimulatorPage() {
  const parking = await getParkingPageData()
  return (
    <main>
      <AutoRefresh seconds={5} />
      <SimulatorPanel lots={parking.lots} />
    </main>
  )
}
