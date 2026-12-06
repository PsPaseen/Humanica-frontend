// In-browser stand-in for the Go backend (VITE_USE_MOCK=true).
// Data lives in localStorage, so edits survive a reload. It follows the same rules the
// backend will: compare with current data, update only changed fields, log each change.
// Reset it with: localStorage.removeItem('mock-db-v1')

import { ApiError } from '../http'
import { getSession } from '../loginService/login'
import {
  ADDRESS_MAX_LENGTH,
  EMAIL_PATTERN,
  PHONE_PATTERN,
  validatePhotoFile,
} from '../userService/rules'
import type {
  HistoryEntry,
  HistoryField,
  Profile,
  SkillOption,
  UpdateProfileRequest,
  UpdateProfileResponse,
  UploadPhotoResponse,
} from '../userService/user'

const DB_KEY = 'mock-db-v1'
const DAY_MS = 24 * 60 * 60 * 1000

// In the real app this comes from the skill_options table (configuration).
const SKILL_OPTIONS: SkillOption[] = [
  { id: 1, name: 'Go' },
  { id: 2, name: 'React' },
  { id: 3, name: 'Flutter' },
  { id: 4, name: 'CI/CD' },
  { id: 5, name: 'TypeScript' },
  { id: 6, name: 'Docker' },
  { id: 7, name: 'PostgreSQL' },
]

type StoredProfile = Omit<Profile, 'photoUrl'>

type MockDb = {
  profile: StoredProfile
  history: HistoryEntry[]
  photos: Record<string, string> // photoPath -> data URL (stands in for Supabase Storage)
}

// Uploaded but not saved yet (like files in the bucket that no profile points to).
const pendingUploads = new Map<string, string>()

function seed(): MockDb {
  const daysAgo = (d: number) => new Date(Date.now() - d * DAY_MS).toISOString()
  const address = '99 ถ.พระราม 4 แขวงรองเมือง เขตปทุมวัน กรุงเทพฯ 10330'
  return {
    profile: {
      id: 1,
      firstName: 'สมชาย',
      lastName: 'ใจดี',
      photoPath: null,
      phone: '0812345678',
      email: 'somchai@example.com',
      address,
      skills: [1, 2],
    },
    history: [
      { id: 4, field: 'skills', oldValue: 'Go', newValue: 'Go, React', changedAt: daysAgo(2) },
      { id: 3, field: 'phone', oldValue: '0899999999', newValue: '0812345678', changedAt: daysAgo(5) },
      { id: 2, field: 'address', oldValue: '12 ถ.สุขุมวิท กรุงเทพฯ', newValue: address, changedAt: daysAgo(10) },
      { id: 1, field: 'email', oldValue: 'somchai@old-mail.com', newValue: 'somchai@example.com', changedAt: daysAgo(20) },
    ],
    photos: {},
  }
}

function loadDb(): MockDb {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw) as MockDb
  } catch {
    // corrupt data: fall through and reseed
  }
  const db = seed()
  saveDb(db)
  return db
}

function saveDb(db: MockDb) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db))
  } catch {
    throw new ApiError(507, 'พื้นที่เก็บข้อมูลของโหมด mock เต็ม ลองใช้รูปที่เล็กลง')
  }
}

const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))

function assertOwnProfile(id: number) {
  if (getSession()?.employee.id !== id) {
    throw new ApiError(403, 'ไม่มีสิทธิ์เข้าถึงโปรไฟล์นี้')
  }
}

function toProfile(db: MockDb): Profile {
  const { photoPath } = db.profile
  return { ...db.profile, photoUrl: photoPath ? (db.photos[photoPath] ?? null) : null }
}

function skillNames(ids: number[]): string {
  return SKILL_OPTIONS.filter((o) => ids.includes(o.id))
    .map((o) => o.name)
    .join(', ')
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new ApiError(400, 'อ่านไฟล์ไม่ได้'))
    reader.readAsDataURL(file)
  })
}

export async function getProfile(id: number): Promise<Profile> {
  await delay()
  assertOwnProfile(id)
  return toProfile(loadDb())
}

export async function getSkillOptions(): Promise<SkillOption[]> {
  await delay(200)
  return SKILL_OPTIONS
}

export async function getHistory(id: number, days: number): Promise<HistoryEntry[]> {
  await delay(300)
  assertOwnProfile(id)
  const since = Date.now() - days * DAY_MS
  return loadDb()
    .history.filter((h) => new Date(h.changedAt).getTime() >= since)
    .sort((a, b) => b.changedAt.localeCompare(a.changedAt))
}

export async function uploadPhoto(id: number, file: File): Promise<UploadPhotoResponse> {
  await delay(700)
  assertOwnProfile(id)
  const error = validatePhotoFile(file)
  if (error) throw new ApiError(400, error)

  const ext = file.type === 'image/png' ? 'png' : 'jpg'
  const random = Math.random().toString(36).slice(2, 8)
  const photoPath = `employees/${id}/${Date.now()}_${random}.${ext}`
  const photoUrl = await readAsDataUrl(file)
  pendingUploads.set(photoPath, photoUrl)
  return { photoPath, photoUrl }
}

export async function updateProfile(req: UpdateProfileRequest): Promise<UpdateProfileResponse> {
  await delay(600)
  assertOwnProfile(req.id)

  const phone = req.phone.trim()
  const email = req.email.trim()
  const address = req.address.trim()
  if (!PHONE_PATTERN.test(phone)) throw new ApiError(400, 'เบอร์มือถือไม่ถูกต้อง')
  if (!EMAIL_PATTERN.test(email)) throw new ApiError(400, 'อีเมลไม่ถูกต้อง')
  if (!address || address.length > ADDRESS_MAX_LENGTH) throw new ApiError(400, 'ที่อยู่ไม่ถูกต้อง')

  const validIds = new Set(SKILL_OPTIONS.map((o) => o.id))
  const skills = [...new Set(req.skills)].sort((a, b) => a - b)
  if (skills.some((s) => !validIds.has(s))) throw new ApiError(400, 'มีทักษะที่ไม่อยู่ในรายการ')

  const db = loadDb()
  const current = db.profile

  // Only accept a photo path this employee uploaded, or the one already saved.
  if (
    req.photoPath !== current.photoPath &&
    (req.photoPath === null ||
      !req.photoPath.startsWith(`employees/${req.id}/`) ||
      !pendingUploads.has(req.photoPath))
  ) {
    throw new ApiError(400, 'รูปโปรไฟล์ไม่ถูกต้อง')
  }

  // Compare with current data; collect only fields that changed.
  const changes: { field: HistoryField; oldValue: string | null; newValue: string | null }[] = []
  if (phone !== current.phone) changes.push({ field: 'phone', oldValue: current.phone, newValue: phone })
  if (email !== current.email) changes.push({ field: 'email', oldValue: current.email, newValue: email })
  if (address !== current.address) changes.push({ field: 'address', oldValue: current.address, newValue: address })
  const currentSkills = [...current.skills].sort((a, b) => a - b)
  if (skills.join() !== currentSkills.join()) {
    changes.push({ field: 'skills', oldValue: skillNames(currentSkills), newValue: skillNames(skills) })
  }
  if (req.photoPath !== current.photoPath) {
    changes.push({ field: 'photo', oldValue: current.photoPath, newValue: req.photoPath })
  }

  if (changes.length === 0) {
    return { profile: toProfile(db), changed: [] }
  }

  db.profile = { ...current, phone, email, address, skills, photoPath: req.photoPath }
  if (req.photoPath && req.photoPath !== current.photoPath) {
    // Keep only the current photo so localStorage stays small.
    db.photos = { [req.photoPath]: pendingUploads.get(req.photoPath)! }
    pendingUploads.delete(req.photoPath)
  }

  const changedAt = new Date().toISOString()
  let nextId = Math.max(0, ...db.history.map((h) => h.id)) + 1
  db.history.unshift(...changes.map((c) => ({ id: nextId++, changedAt, ...c })))

  saveDb(db)
  return { profile: toProfile(db), changed: changes.map((c) => c.field) }
}
