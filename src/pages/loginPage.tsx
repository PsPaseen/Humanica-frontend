import { useForm } from 'react-hook-form'
import { useMutation } from '@tanstack/react-query'
import { Navigate, useLocation, useNavigate } from 'react-router'
import { TextField } from '../components/TextField'
import { getSession, login, type LoginRequest } from '../service/loginService/login'
import './loginPage.css'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginRequest>({ defaultValues: { email: '', password: '' } })

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: () => navigate(redirectTo, { replace: true }),
  })

  // Already logged in: skip the login page.
  if (getSession()) return <Navigate to="/" replace />

  const onSubmit = (values: LoginRequest) => {
    loginMutation.mutate({ email: values.email.trim(), password: values.password })
  }

  const isPending = loginMutation.isPending

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="login-header">
          <div className="login-logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" />
            </svg>
          </div>
          <h1>Employee Portal</h1>
          <p>เข้าสู่ระบบเพื่อดูและแก้ไขโปรไฟล์ของคุณ</p>
        </div>

        {loginMutation.isError && (
          <div className="login-alert" role="alert">
            {loginMutation.error.message}
          </div>
        )}

        <TextField
          label="อีเมล"
          type="email"
          autoComplete="username"
          placeholder="name@company.com"
          autoFocus
          disabled={isPending}
          error={errors.email?.message}
          {...register('email', {
            required: 'กรอกอีเมล',
            pattern: { value: EMAIL_PATTERN, message: 'รูปแบบอีเมลไม่ถูกต้อง' },
            onChange: () => loginMutation.reset(),
          })}
        />

        <TextField
          label="รหัสผ่าน"
          type="password"
          autoComplete="current-password"
          placeholder="รหัสผ่าน"
          disabled={isPending}
          error={errors.password?.message}
          {...register('password', {
            required: 'กรอกรหัสผ่าน',
            onChange: () => loginMutation.reset(),
          })}
        />

        <button type="submit" className="login-button" disabled={isPending}>
          {isPending ? 'กำลังเข้าสู่ระบบ…' : 'เข้าสู่ระบบ'}
        </button>

        {import.meta.env.VITE_USE_MOCK === 'true' && (
          <p className="login-hint">บัญชีทดสอบ: somchai@example.com / password</p>
        )}
      </form>
    </main>
  )
}
