// Profile API calls. With VITE_USE_MOCK=true they go to service/mock/mockApi.ts instead.
//
// Backend contract (Go):
//   GET  /api/profile/{id}                   -> Profile
//   GET  /api/skills/options                 -> SkillOption[]
//   GET  /api/profile/{id}/history?days=7    -> HistoryEntry[] (newest first)
//   POST /api/upload/photo   multipart: id, file      -> UploadPhotoResponse
//   POST /api/profile/update JSON UpdateProfileRequest -> UpdateProfileResponse
//        The backend compares each field with the current row, updates only what changed,
//        and writes one profile_changes row per changed field (all in one transaction).

import { apiFetch, USE_MOCK } from '../http'
import * as mock from '../mock/mockApi'

export type Profile = {
  id: number
  firstName: string
  lastName: string
  photoPath: string | null // stored in DB, e.g. employees/1/20261203_ab12.jpg
  photoUrl: string | null // built by the backend (Supabase public or signed URL)
  phone: string
  email: string
  address: string
  skills: number[] // skill_options ids
}

export type SkillOption = {
  id: number
  name: string
}

export type HistoryField = 'phone' | 'email' | 'address' | 'skills' | 'photo'

export type HistoryEntry = {
  id: number
  field: HistoryField
  oldValue: string | null
  newValue: string | null
  changedAt: string // ISO 8601
}

export type UploadPhotoResponse = {
  photoPath: string
  photoUrl: string
}

export type UpdateProfileRequest = {
  id: number
  phone: string
  email: string
  address: string
  skills: number[]
  photoPath: string | null
}

export type UpdateProfileResponse = {
  profile: Profile
  changed: HistoryField[]
}

export function getProfile(id: number): Promise<Profile> {
  if (USE_MOCK) return mock.getProfile(id)
  return apiFetch(`/api/profile/${id}`)
}

export function getSkillOptions(): Promise<SkillOption[]> {
  if (USE_MOCK) return mock.getSkillOptions()
  return apiFetch('/api/skills/options')
}

export function getHistory(id: number, days: number): Promise<HistoryEntry[]> {
  if (USE_MOCK) return mock.getHistory(id, days)
  return apiFetch(`/api/profile/${id}/history?days=${days}`)
}

export function uploadPhoto(id: number, file: File): Promise<UploadPhotoResponse> {
  if (USE_MOCK) return mock.uploadPhoto(id, file)
  const body = new FormData()
  body.append('id', String(id))
  body.append('file', file)
  return apiFetch('/api/upload/photo', { method: 'POST', body })
}

export function updateProfile(req: UpdateProfileRequest): Promise<UpdateProfileResponse> {
  if (USE_MOCK) return mock.updateProfile(req)
  return apiFetch('/api/profile/update', { method: 'POST', body: JSON.stringify(req) })
}
