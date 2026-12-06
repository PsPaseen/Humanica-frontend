import { useEffect } from 'react'
import { Icon } from './Icon'
import './components.css'

export type ToastTone = 'success' | 'neutral'

type Props = {
  message: string
  tone: ToastTone
  onClose: () => void
}

// Small message at the bottom of the screen that hides itself after 3 seconds.
export function Toast({ message, tone, onClose }: Props) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000)
    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className={`toast toast-${tone}`} role="status">
      {tone === 'success' && <Icon name="check" />}
      {message}
    </div>
  )
}
