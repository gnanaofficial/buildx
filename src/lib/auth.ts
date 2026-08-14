'use client'

export const ADMIN_EMAIL = 'admin@gmail.com'
export const ADMIN_PASS = 'Gnana@8179'

const AUTH_KEY = 'buildx_admin_session'

export function checkAdminSession(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(AUTH_KEY) === 'true'
  } catch (e) {
    return false
  }
}

export function setAdminSession(isLoggedIn: boolean): void {
  if (typeof window === 'undefined') return
  try {
    if (isLoggedIn) {
      localStorage.setItem(AUTH_KEY, 'true')
    } else {
      localStorage.removeItem(AUTH_KEY)
    }
  } catch (e) {
    console.error(e)
  }
}
