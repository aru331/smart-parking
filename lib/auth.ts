'use client'

export type UserRole = 'user' | 'admin'

export type AppUser = {
  id: string
  name: string
  email: string
  role: UserRole
  createdAt: string
}

const USERS_KEY = 'smart-parking-users'
const SESSION_KEY = 'smart-parking-session'

function readUsers(): AppUser[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(window.localStorage.getItem(USERS_KEY) ?? '[]') as AppUser[]
  } catch {
    return []
  }
}

export function getCurrentUser(): AppUser | null {
  if (typeof window === 'undefined') return null
  try {
    const value = window.localStorage.getItem(SESSION_KEY)
    return value ? (JSON.parse(value) as AppUser) : null
  } catch {
    return null
  }
}

export function registerUser(name: string, email: string, password: string): { ok: true; user: AppUser } | { ok: false; error: string } {
  const cleanName = name.trim()
  const cleanEmail = email.trim().toLowerCase()
  if (cleanName.length < 2) return { ok: false, error: 'Атыңызды толық енгізіңіз.' }
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) return { ok: false, error: 'Дұрыс email енгізіңіз.' }
  if (password.length < 6) return { ok: false, error: 'Құпиясөз кемінде 6 таңба болуы керек.' }
  if (readUsers().some((user) => user.email === cleanEmail)) return { ok: false, error: 'Бұл email бұрын тіркелген.' }

  const user: AppUser = {
    id: crypto.randomUUID(),
    name: cleanName,
    email: cleanEmail,
    role: cleanEmail === 'admin@smartparking.kz' ? 'admin' : 'user',
    createdAt: new Date().toISOString(),
  }
  window.localStorage.setItem(USERS_KEY, JSON.stringify([...readUsers(), user]))
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return { ok: true, user }
}

export function loginUser(email: string, password: string): { ok: true; user: AppUser } | { ok: false; error: string } {
  const cleanEmail = email.trim().toLowerCase()
  if (!cleanEmail || password.length < 1) return { ok: false, error: 'Email мен құпиясөзді енгізіңіз.' }
  const user = readUsers().find((item) => item.email === cleanEmail)
  if (!user) return { ok: false, error: 'Қолданушы табылмады. Алдымен тіркеліңіз.' }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return { ok: true, user }
}

export function logoutUser() {
  if (typeof window !== 'undefined') window.localStorage.removeItem(SESSION_KEY)
}
