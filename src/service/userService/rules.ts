// Validation rules shared by the profile form and the mock API.
// The Go backend must enforce the same rules.

export const PHONE_PATTERN = /^0\d{9}$/
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const ADDRESS_MAX_LENGTH = 500

export const PHOTO_MAX_BYTES = 2 * 1024 * 1024
export const PHOTO_TYPES = ['image/jpeg', 'image/png']

export function validatePhotoFile(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return 'รองรับเฉพาะไฟล์ JPG หรือ PNG'
  if (file.size > PHOTO_MAX_BYTES) return 'ไฟล์ใหญ่เกิน 2 MB'
  return null
}
