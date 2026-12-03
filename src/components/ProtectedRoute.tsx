import { Navigate, Outlet, useLocation } from 'react-router'
import { getSession } from '../service/loginService/login'

// Wrap routes that need a logged-in employee; others are sent to /login.
export function ProtectedRoute() {
  const location = useLocation()
  if (!getSession()) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  return <Outlet />
}
