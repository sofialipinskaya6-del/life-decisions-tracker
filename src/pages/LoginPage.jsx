import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { SEGMENT, SEGMENTS } from '@/lib/utils'
import { useAuth } from '../auth/AuthContext.jsx'
import { AuthError, EMAIL_PATTERN, MIN_PASSWORD_LENGTH } from '../storage/usersRepo.js'

const MODES = [
  { value: 'login', label: 'Вход' },
  { value: 'register', label: 'Регистрация' },
]

const EMPTY = { name: '', email: '', password: '', password2: '' }

function validate(mode, v) {
  const errors = {}
  const isRegister = mode === 'register'
  if (isRegister && !v.name.trim()) errors.name = 'Введите имя'
  if (!v.email.trim()) errors.email = 'Введите email'
  else if (!EMAIL_PATTERN.test(v.email.trim())) errors.email = 'Неверный формат email'
  if (!v.password) errors.password = 'Введите пароль'
  else if (isRegister && v.password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов`
  }
  if (isRegister) {
    if (!v.password2) errors.password2 = 'Повторите пароль'
    else if (v.password2 !== v.password) errors.password2 = 'Пароли не совпадают'
  }
  return errors
}

/** Куда вернуться после входа: исходный адрес из RequireAuth или «Сегодня». */
function targetPath(state) {
  const from = state?.from
  if (!from?.pathname || from.pathname === '/login') return '/'
  return `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
}

export default function LoginPage() {
  const { user, login, register } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // Вошедший пользователь на /login не задерживается; сразу после входа — возврат на исходную страницу.
  if (user) return <Navigate to={targetPath(location.state)} replace />

  const isRegister = mode === 'register'

  const set = (key) => (e) => {
    const value = e.target.value
    setValues((v) => ({ ...v, [key]: value }))
  }

  const switchMode = (next) => {
    if (!next || next === mode) return
    setMode(next)
    setErrors({})
    setFormError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate(mode, values)
    setErrors(found)
    setFormError('')
    if (Object.keys(found).length > 0) return
    setSubmitting(true)
    try {
      if (isRegister) {
        await register({ name: values.name, email: values.email, password: values.password })
      } else {
        await login({ email: values.email, password: values.password })
      }
    } catch (error) {
      if (error instanceof AuthError && error.field) setErrors({ [error.field]: error.message })
      else setFormError(error.message)
      setSubmitting(false)
    }
  }

  const field = (key, label, props) => (
    <div className="field">
      <Label htmlFor={`auth-${key}`}>{label}</Label>
      <Input
        id={`auth-${key}`}
        value={values[key]}
        onChange={set(key)}
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `auth-${key}-error` : undefined}
        {...props}
      />
      {errors[key] && <div id={`auth-${key}-error`} className="error">{errors[key]}</div>}
    </div>
  )

  return (
    <div className="auth-page">
      <Card asChild className="auth-card">
        <form onSubmit={handleSubmit} noValidate>
          <h1 className="auth-title">Трекер решений</h1>
          <p className="hint auth-lead">
            {isRegister
              ? 'Создайте аккаунт — ваши решения будут видны только вам.'
              : 'Войдите, чтобы увидеть свои решения.'}
          </p>

          <ToggleGroup
            type="single"
            variant="outline"
            spacing={1}
            className={`mb-5 w-full ${SEGMENTS}`}
            aria-label="Вход или регистрация"
            value={mode}
            onValueChange={switchMode}
          >
            {MODES.map((m) => (
              <ToggleGroupItem key={m.value} value={m.value} className={`flex-1 ${SEGMENT}`}>
                {m.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>

          {isRegister && field('name', 'Имя', { autoComplete: 'name' })}
          {field('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
          {field('password', 'Пароль', {
            type: 'password',
            autoComplete: isRegister ? 'new-password' : 'current-password',
          })}
          {isRegister && field('password2', 'Повторите пароль', { type: 'password', autoComplete: 'new-password' })}

          {formError && <p className="error auth-form-error" role="alert">{formError}</p>}

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting
              ? isRegister ? 'Регистрирую…' : 'Вхожу…'
              : isRegister ? 'Зарегистрироваться' : 'Войти'}
          </Button>

          {/* ИДЗ2, аудит безопасности: сайт публичный, а вход учебный — предупреждаем до ввода пароля. */}
          <p className="hint auth-note">
            Учебный вход: аккаунт и записи хранятся только в этом браузере. Не используйте настоящий пароль.
          </p>
        </form>
      </Card>
    </div>
  )
}
