import { Icon } from './Icon'
import './components.css'

type Props = {
  name: string
  onLogout: () => void
}

export function AppHeader({ name, onLogout }: Props) {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <span className="app-brand">
          <Icon name="building" size={18} />
          Employee Portal
        </span>
        <div className="app-header-right">
          <span className="app-header-user">{name}</span>
          <button type="button" className="btn btn-ghost" onClick={onLogout}>
            <Icon name="logout" />
            ออกจากระบบ
          </button>
        </div>
      </div>
    </header>
  )
}
