// Login API + session storage.
// Backend contract (Go, to implement):
//   POST {VITE_API_URL}/api/auth/login   body: { email, password }
//   200 -> { token, employee: { id, firstName, lastName } }
//   401 -> { message }

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const SESSION_KEY = 'session'

export type LoginRequest = {
  email: string
  password: string
}

export type LoggedInEmployee = {
  id: number
  firstName: string
  lastName: string
}

export type Session = {
  token: string
  employee: LoggedInEmployee
}

export async function login(req: LoginRequest): Promise<Session> {
  const session = USE_MOCK ? await mockLogin(req) : await callLoginApi(req)
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function logout() {
  localStorage.removeItem(SESSION_KEY)
}

export function getSession(): Session | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as Session
  } catch {
    localStorage.removeItem(SESSION_KEY)
    return null
  }
}

async function callLoginApi(req: LoginRequest): Promise<Session> {
  let res: Response
  try {
    res = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req),
    })
  } catch {
    throw new Error('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่อีกครั้ง')
  }

  if (!res.ok) {
    const body = await res.json().catch(() => null)
    if (res.status === 401) throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
    throw new Error(body?.message ?? 'เข้าสู่ระบบไม่สำเร็จ ลองใหม่อีกครั้ง')
  }
  return res.json()
}

// Used until the backend is ready: VITE_USE_MOCK=true in .env.local
async function mockLogin(req: LoginRequest): Promise<Session> {
  await new Promise((r) => setTimeout(r, 600))
  if (req.email === 'somchai@example.com' && req.password === 'password') {
    return {
      token: 'mock-token',
      employee: { id: 1, firstName: 'สมชาย', lastName: 'ใจดี' },
    }
  }
  throw new Error('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
}
