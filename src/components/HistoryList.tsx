import type { HistoryEntry, HistoryField } from '../service/userService/user'
import { Icon, type IconName } from './Icon'
import './components.css'

const FIELD_LABEL: Record<HistoryField, string> = {
  phone: 'เบอร์มือถือ',
  email: 'อีเมล',
  address: 'ที่อยู่',
  skills: 'ทักษะ',
  photo: 'รูปโปรไฟล์',
}

const FIELD_ICON: Record<HistoryField, IconName> = {
  phone: 'phone',
  email: 'mail',
  address: 'pin',
  skills: 'code',
  photo: 'photo',
}

const relative = new Intl.RelativeTimeFormat('th', { numeric: 'auto' })
const absolute = new Intl.DateTimeFormat('th-TH', { dateStyle: 'medium', timeStyle: 'short' })

function timeAgo(iso: string): string {
  const minutes = Math.round((new Date(iso).getTime() - Date.now()) / 60_000)
  if (minutes > -1) return 'เมื่อสักครู่'
  if (minutes > -60) return relative.format(minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours > -24) return relative.format(hours, 'hour')
  return relative.format(Math.round(hours / 24), 'day')
}

export function HistoryList({ entries }: { entries: HistoryEntry[] }) {
  if (entries.length === 0) {
    return <p className="empty-text">ไม่มีการแก้ไขในช่วงนี้</p>
  }

  return (
    <ol className="history-list">
      {entries.map((h) => (
        <li key={h.id} className="history-item">
          <span className="history-icon">
            <Icon name={FIELD_ICON[h.field]} size={15} />
          </span>
          <div className="history-body">
            <div className="history-title">
              <span>แก้ไข{FIELD_LABEL[h.field]}</span>
              <time dateTime={h.changedAt} title={absolute.format(new Date(h.changedAt))}>
                {timeAgo(h.changedAt)}
              </time>
            </div>
            {h.field === 'photo' ? (
              <p className="history-change">อัปโหลดรูปใหม่</p>
            ) : (
              <p className="history-change">
                <span className="history-old">{h.oldValue || '-'}</span>
                <Icon name="arrow" size={12} />
                <span className="history-new">{h.newValue || '-'}</span>
              </p>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}
