import { getSession, logout } from './loginService/login'

export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

// fetch wrapper for the Go backend: adds the bearer token, JSON header,
// turns non-2xx responses into ApiError, and sends the user to /login on 401.
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  const token = getSession()?.token
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง')
  }

  if (res.status === 401) {
    logout()
    window.location.assign('/login')
    throw new ApiError(401, 'เซสชันหมดอายุ เข้าสู่ระบบใหม่')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(res.status, body?.message ?? 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง')
  }

  if (res.status === 204) return undefined as T
  return res.json() as Promise<T>
}
