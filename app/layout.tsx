import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Inter, Unbounded } from 'next/font/google'
import 'leaflet/dist/leaflet.css'
import './globals.css'
import { NotificationProvider } from '@/components/notification-provider'

const inter = Inter({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-inter',
})

const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic', 'cyrillic-ext'],
  variable: '--font-unbounded',
})

export const metadata: Metadata = {
  title: 'Тұрақ.kz — Автотұрақты онлайн брондау',
  description:
    'Ақтаудағы автотұрақтарды картадан табыңыз, қауіпсіз брондаңыз және GPS арқылы таңдалған тұраққа бағыт алыңыз.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  themeColor: '#1f6f86',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="kk" className={`bg-background ${inter.variable} ${unbounded.variable}`}>
      <body className="font-sans antialiased">
        <NotificationProvider>{children}</NotificationProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
