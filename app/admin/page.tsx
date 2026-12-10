import type { Metadata } from 'next'
import { getParkingPageData } from '@/lib/parking-data'
import { AdminDashboard } from '@/components/admin-dashboard'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Админ панель — Smart Parking', robots: { index: false, follow: false } }

export default async function AdminPage() {
  const parking = await getParkingPageData()
  return <AdminDashboard lots={parking.lots} />
}
