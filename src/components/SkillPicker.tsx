import type { SkillOption } from '../service/userService/user'
import { Icon } from './Icon'
import './components.css'

type Props = {
  options: SkillOption[]
  value: number[]
  editable: boolean
  onChange?: (value: number[]) => void
}

// View mode: chips of the selected skills. Edit mode: every option as a toggle.
export function SkillPicker({ options, value, editable, onChange }: Props) {
  if (!editable) {
    const selected = options.filter((o) => value.includes(o.id))
    if (selected.length === 0) return <p className="empty-text">ยังไม่ได้เลือกทักษะ</p>
    return (
      <ul className="chip-list">
        {selected.map((o) => (
          <li key={o.id} className="chip chip-on">
            {o.name}
          </li>
        ))}
      </ul>
    )
  }

  const toggle = (id: number) =>
    onChange?.(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])

  return (
    <div className="chip-list" role="group" aria-label="เลือกทักษะ">
      {options.map((o) => {
        const on = value.includes(o.id)
        return (
          <button
            key={o.id}
            type="button"
            className={`chip chip-button${on ? ' chip-on' : ''}`}
            aria-pressed={on}
            onClick={() => toggle(o.id)}
          >
            {on && <Icon name="check" size={13} />}
            {o.name}
          </button>
        )
      })}
    </div>
  )
}
