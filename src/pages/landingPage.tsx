import { useCallback, useState } from 'react'
import { Controller, useForm, useWatch, type RegisterOptions } from 'react-hook-form'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { AppHeader } from '../components/AppHeader'
import { Avatar } from '../components/Avatar'
import { HistoryList } from '../components/HistoryList'
import { Icon, type IconName } from '../components/Icon'
import { SkillPicker } from '../components/SkillPicker'
import { TextField } from '../components/TextField'
import { Toast, type ToastTone } from '../components/Toast'
import { getSession, logout } from '../service/loginService/login'
import {
  getHistory,
  getProfile,
  getSkillOptions,
  updateProfile,
  uploadPhoto,
  type HistoryField,
  type UploadPhotoResponse,
} from '../service/userService/user'
import {
  ADDRESS_MAX_LENGTH,
  EMAIL_PATTERN,
  PHONE_PATTERN,
  validatePhotoFile,
} from '../service/userService/rules'
import '../components/components.css'
import './landingPage.css'

const HISTORY_DAY_OPTIONS = [7, 14, 30]
const DEFAULT_HISTORY_DAYS = Number(import.meta.env.VITE_HISTORY_DAYS) || 7

type FormValues = {
  phone: string
  email: string
  address: string
  skills: number[]
}

type ContactField = 'phone' | 'email' | 'address'

const CONTACT_FIELDS: {
  name: ContactField
  label: string
  icon: IconName
  type: string
  autoComplete: string
  placeholder: string
  rules: RegisterOptions<FormValues, ContactField>
}[] = [
  {
    name: 'phone',
    label: 'เบอร์มือถือ',
    icon: 'phone',
    type: 'tel',
    autoComplete: 'tel',
    placeholder: '0812345678',
    rules: {
      required: 'กรอกเบอร์มือถือ',
      pattern: { value: PHONE_PATTERN, message: 'เบอร์มือถือต้องเป็นตัวเลข 10 หลัก ขึ้นต้นด้วย 0' },
    },
  },
  {
    name: 'email',
    label: 'อีเมล',
    icon: 'mail',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'name@company.com',
    rules: {
      required: 'กรอกอีเมล',
      pattern: { value: EMAIL_PATTERN, message: 'รูปแบบอีเมลไม่ถูกต้อง' },
    },
  },
  {
    name: 'address',
    label: 'ที่อยู่',
    icon: 'pin',
    type: 'text',
    autoComplete: 'street-address',
    placeholder: 'บ้านเลขที่ ถนน แขวง เขต จังหวัด รหัสไปรษณีย์',
    rules: {
      validate: (v) => v.trim() !== '' || 'กรอกที่อยู่',
      maxLength: { value: ADDRESS_MAX_LENGTH, message: `ที่อยู่ยาวได้ไม่เกิน ${ADDRESS_MAX_LENGTH} ตัวอักษร` },
    },
  },
]

const FIELD_LABEL: Record<HistoryField, string> = {
  phone: 'เบอร์มือถือ',
  email: 'อีเมล',
  address: 'ที่อยู่',
  skills: 'ทักษะ',
  photo: 'รูปโปรไฟล์',
}

const sameSet = (a: number[], b: number[]) =>
  a.length === b.length && a.every((v) => b.includes(v))

const ChangedBadge = () => <span className="badge badge-changed">แก้แล้ว</span>

export const LandingPage = () => {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const session = getSession()
  const employeeId = session?.employee.id ?? 0

  const [editing, setEditing] = useState(false)
  const [pendingPhoto, setPendingPhoto] = useState<UploadPhotoResponse | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [historyDays, setHistoryDays] = useState(DEFAULT_HISTORY_DAYS)
  const [toast, setToast] = useState<{ id: number; message: string; tone: ToastTone } | null>(null)

  const profileQuery = useQuery({
    queryKey: ['profile', employeeId],
    queryFn: () => getProfile(employeeId),
  })
  const skillOptionsQuery = useQuery({
    queryKey: ['skillOptions'],
    queryFn: getSkillOptions,
    staleTime: Infinity,
  })
  const historyQuery = useQuery({
    queryKey: ['history', employeeId, historyDays],
    queryFn: () => getHistory(employeeId, historyDays),
    placeholderData: keepPreviousData,
  })

  const { register, control, handleSubmit, reset, formState } = useForm<FormValues>()
  const watched = useWatch({ control })

  const uploadMutation = useMutation({
    mutationFn: (file: File) => uploadPhoto(employeeId, file),
    onSuccess: (photo) => setPendingPhoto(photo),
    onError: (err) => setPhotoError(err.message),
  })

  const saveMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: ({ profile, changed }) => {
      queryClient.setQueryData(['profile', employeeId], profile)
      queryClient.invalidateQueries({ queryKey: ['history', employeeId] })
      setEditing(false)
      setPendingPhoto(null)
      setToast({
        id: Date.now(),
        tone: changed.length ? 'success' : 'neutral',
        message: changed.length
          ? `บันทึกแล้ว ${changed.length} รายการ: ${changed.map((f) => FIELD_LABEL[f]).join(', ')}`
          : 'ไม่มีข้อมูลที่เปลี่ยน',
      })
    },
  })

  const closeToast = useCallback(() => setToast(null), [])

  const handleLogout = () => {
    logout()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  const profile = profileQuery.data
  const fullName = session ? `${session.employee.firstName} ${session.employee.lastName}` : ''

  if (!profile) {
    return (
      <div className="profile-page">
        <AppHeader name={fullName} onLogout={handleLogout} />
        <main className="profile-main">
          <div className="card state-card">
            {profileQuery.isError ? (
              <>
                <p>{profileQuery.error.message}</p>
                <button type="button" className="btn btn-secondary" onClick={() => profileQuery.refetch()}>
                  ลองอีกครั้ง
                </button>
              </>
            ) : (
              <p>กำลังโหลดโปรไฟล์…</p>
            )}
          </div>
        </main>
      </div>
    )
  }

  // Which fields differ from the saved profile (only while editing).
  const changedFields = new Set<HistoryField>()
  if (editing) {
    for (const f of CONTACT_FIELDS) {
      if ((watched[f.name] ?? '').trim() !== profile[f.name]) changedFields.add(f.name)
    }
    const skills = (watched.skills ?? []).filter((s): s is number => typeof s === 'number')
    if (!sameSet(skills, profile.skills)) changedFields.add('skills')
    if (pendingPhoto && pendingPhoto.photoPath !== profile.photoPath) changedFields.add('photo')
  }

  const startEdit = () => {
    reset({
      phone: profile.phone,
      email: profile.email,
      address: profile.address,
      skills: profile.skills,
    })
    setPendingPhoto(null)
    setPhotoError('')
    saveMutation.reset()
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    setPendingPhoto(null)
    setPhotoError('')
    saveMutation.reset()
  }

  const handleSelectPhoto = (file: File) => {
    const error = validatePhotoFile(file)
    setPhotoError(error ?? '')
    if (!error) uploadMutation.mutate(file)
  }

  const onSubmit = (values: FormValues) => {
    saveMutation.mutate({
      id: profile.id,
      phone: values.phone.trim(),
      email: values.email.trim(),
      address: values.address.trim(),
      skills: [...values.skills].sort((a, b) => a - b),
      photoPath: pendingPhoto?.photoPath ?? profile.photoPath,
    })
  }

  const saving = saveMutation.isPending
  const uploading = uploadMutation.isPending
  const employeeCode = `EMP-${String(profile.id).padStart(4, '0')}`

  return (
    <div className="profile-page">
      <AppHeader name={`${profile.firstName} ${profile.lastName}`} onLogout={handleLogout} />

      <main className="profile-main">
        <form className="profile-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <section className="card profile-hero" aria-label="ข้อมูลพนักงาน">
            <Avatar
              photoUrl={pendingPhoto?.photoUrl ?? profile.photoUrl}
              firstName={profile.firstName}
              lastName={profile.lastName}
              editable={editing}
              uploading={uploading}
              onSelectFile={handleSelectPhoto}
            />

            <div className="profile-identity">
              <div className="profile-name-row">
                <h1>
                  {profile.firstName} {profile.lastName}
                </h1>
                <span className="badge" title="ชื่อและนามสกุลแก้ไขไม่ได้">
                  <Icon name="lock" size={12} />
                  แก้ไขไม่ได้
                </span>
                {changedFields.has('photo') && <ChangedBadge />}
              </div>
              <p className="profile-sub">รหัสพนักงาน {employeeCode}</p>
              {editing && (
                <p className={photoError ? 'field-error' : 'profile-hint'} role={photoError ? 'alert' : undefined}>
                  {photoError ||
                    (pendingPhoto
                      ? 'รูปใหม่ จะใช้งานเมื่อกดบันทึก'
                      : 'กดไอคอนกล้องเพื่อเปลี่ยนรูป (JPG หรือ PNG ไม่เกิน 2 MB)')}
                </p>
              )}
            </div>

            <div className="profile-actions">
              {editing ? (
                <>
                  <button
                    key="cancel"
                    type="button"
                    className="btn btn-ghost"
                    onClick={cancelEdit}
                    disabled={saving}
                  >
                    ยกเลิก
                  </button>
                  <button key="save" type="submit" className="btn btn-primary" disabled={saving || uploading}>
                    {saving
                      ? 'กำลังบันทึก…'
                      : `บันทึก${changedFields.size ? ` (${changedFields.size})` : ''}`}
                  </button>
                </>
              ) : (
                <button key="edit" type="button" className="btn btn-secondary" onClick={startEdit}>
                  <Icon name="edit" />
                  แก้ไขโปรไฟล์
                </button>
              )}
            </div>
          </section>

          {saveMutation.isError && (
            <div className="form-alert" role="alert">
              {saveMutation.error.message}
            </div>
          )}

          <div className="profile-grid">
            <section className="card">
              <div className="card-head">
                <h2>ข้อมูลติดต่อ</h2>
              </div>
              {editing ? (
                <div className="contact-form">
                  {CONTACT_FIELDS.map((f) => (
                    <TextField
                      key={f.name}
                      label={
                        <>
                          {f.label}
                          {changedFields.has(f.name) && <ChangedBadge />}
                        </>
                      }
                      type={f.type}
                      autoComplete={f.autoComplete}
                      placeholder={f.placeholder}
                      disabled={saving}
                      error={formState.errors[f.name]?.message}
                      {...register(f.name, f.rules)}
                    />
                  ))}
                </div>
              ) : (
                <dl className="info-list">
                  {CONTACT_FIELDS.map((f) => (
                    <div key={f.name} className="info-row">
                      <dt>
                        <Icon name={f.icon} size={15} />
                        {f.label}
                      </dt>
                      <dd>{profile[f.name] || '-'}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </section>

            <section className="card">
              <div className="card-head">
                <h2>ทักษะ</h2>
                {changedFields.has('skills') && <ChangedBadge />}
              </div>
              {skillOptionsQuery.data ? (
                editing ? (
                  <>
                    <Controller
                      name="skills"
                      control={control}
                      render={({ field }) => (
                        <SkillPicker
                          options={skillOptionsQuery.data}
                          value={field.value}
                          onChange={field.onChange}
                          editable
                        />
                      )}
                    />
                    <p className="profile-hint">เลือกได้หลายทักษะ ตัวเลือกมาจากการตั้งค่าของระบบ</p>
                  </>
                ) : (
                  <SkillPicker options={skillOptionsQuery.data} value={profile.skills} editable={false} />
                )
              ) : (
                <p className="empty-text">
                  {skillOptionsQuery.isError ? 'โหลดตัวเลือกทักษะไม่ได้' : 'กำลังโหลด…'}
                </p>
              )}
            </section>
          </div>
        </form>

        <section className="card">
          <div className="card-head">
            <h2>
              <Icon name="history" />
              ประวัติการแก้ไข
            </h2>
            <select
              aria-label="ช่วงเวลา"
              value={historyDays}
              onChange={(e) => setHistoryDays(Number(e.target.value))}
            >
              {[...new Set([DEFAULT_HISTORY_DAYS, ...HISTORY_DAY_OPTIONS])]
                .sort((a, b) => a - b)
                .map((d) => (
                  <option key={d} value={d}>
                    {d} วันล่าสุด
                  </option>
                ))}
            </select>
          </div>
          {historyQuery.isError ? (
            <p className="empty-text">{historyQuery.error.message}</p>
          ) : historyQuery.data ? (
            <div className={historyQuery.isPlaceholderData ? 'is-stale' : undefined}>
              <HistoryList entries={historyQuery.data} />
            </div>
          ) : (
            <p className="empty-text">กำลังโหลด…</p>
          )}
        </section>
      </main>

      {toast && <Toast key={toast.id} message={toast.message} tone={toast.tone} onClose={closeToast} />}
    </div>
  )
}
