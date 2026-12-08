'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

// Серверден жаңа деректі (бос орындар) әр N секунд сайын қайта алады.
// Таңдалған орын мен форма күйі сақталады, тек props жаңарады.
export function AutoRefresh({ seconds = 5 }: { seconds?: number }) {
  const router = useRouter()

  useEffect(() => {
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh()
    }, seconds * 1000)
    return () => window.clearInterval(id)
  }, [router, seconds])

  return null
}
