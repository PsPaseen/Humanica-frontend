import { useState, type ComponentProps, type ReactNode } from 'react'
import './TextField.css'

type Props = ComponentProps<'input'> & {
  label: ReactNode
  error?: string
}

// Label + input + error message. Works with react-hook-form's register()
// (React 19 passes `ref` as a normal prop). type="password" gets a show/hide toggle.
export function TextField({ label, error, id, name, type = 'text', ...inputProps }: Props) {
  const [showPassword, setShowPassword] = useState(false)
  const inputId = id ?? name
  const isPassword = type === 'password'
  const errorId = `${inputId}-error`

  return (
    <div className="text-field">
      <label htmlFor={inputId}>{label}</label>
      <div className="text-field-control">
        <input
          id={inputId}
          name={name}
          type={isPassword && showPassword ? 'text' : type}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            className="text-field-toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
          >
            {showPassword ? 'ซ่อน' : 'แสดง'}
          </button>
        )}
      </div>
      {error && (
        <span id={errorId} className="text-field-error">
          {error}
        </span>
      )}
    </div>
  )
}
