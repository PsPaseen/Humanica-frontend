import { useNavigate } from 'react-router'
import { getSession, logout } from '../service/loginService/login'

// Placeholder after login: the profile page will replace this.
export const LandingPage = () => {
  const navigate = useNavigate()
  const employee = getSession()?.employee

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main style={{ padding: 32 }}>
      <h1>
        สวัสดี {employee?.firstName} {employee?.lastName}
      </h1>
      <button type="button" onClick={handleLogout}>
        ออกจากระบบ
      </button>
    </main>
  )
}
