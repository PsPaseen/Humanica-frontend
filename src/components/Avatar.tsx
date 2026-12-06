import { PHOTO_TYPES } from '../service/userService/rules'
import { Icon } from './Icon'
import './components.css'

type Props = {
  photoUrl: string | null
  firstName: string
  lastName: string
  editable?: boolean
  uploading?: boolean
  onSelectFile?: (file: File) => void
}

// Profile photo (or initials). In edit mode a camera button opens the file picker.
export function Avatar({ photoUrl, firstName, lastName, editable, uploading, onSelectFile }: Props) {
  const initials = `${firstName.charAt(0)}${lastName.charAt(0)}`

  return (
    <div className="avatar">
      <div className="avatar-circle">
        {photoUrl ? (
          <img src={photoUrl} alt={`รูปโปรไฟล์ของ ${firstName} ${lastName}`} />
        ) : (
          <span aria-hidden="true">{initials}</span>
        )}
        {uploading && <div className="avatar-overlay">กำลังอัปโหลด…</div>}
      </div>

      {editable && (
        <label className="avatar-upload" title="เปลี่ยนรูปโปรไฟล์" aria-disabled={uploading}>
          <Icon name="camera" size={15} />
          <span className="sr-only">เปลี่ยนรูปโปรไฟล์</span>
          <input
            type="file"
            accept={PHOTO_TYPES.join(',')}
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = '' // allow picking the same file again
              if (file) onSelectFile?.(file)
            }}
          />
        </label>
      )}
    </div>
  )
}
