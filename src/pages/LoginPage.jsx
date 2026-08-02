import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validateLoginForm, isFormValid } from '../utils/validators'
import Button from '../components/common/Button'
import './LoginPage.css'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [values, setValues] = useState({ username: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const validationErrors = validateLoginForm(values)
    setErrors(validationErrors)
    setFormError('')

    if (!isFormValid(validationErrors)) return

    setIsSubmitting(true)
    try {
      await login(values)
      const redirectTo = location.state?.from?.pathname || '/dashboard'
      navigate(redirectTo, { replace: true })
    } catch (error) {
      setFormError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="login page-fade-in">
      <div className="login__card">
        <h1>Welcome back</h1>
        <p className="login__subtitle">Sign in to access the FastClaim Underwriting Processing platform.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="login__field">
            <label htmlFor="username">Username</label>
            <input
              id="username"
              name="username"
              type="text"
              autoComplete="username"
              value={values.username}
              onChange={handleChange}
              aria-invalid={Boolean(errors.username)}
              aria-describedby={errors.username ? 'username-error' : undefined}
            />
            {errors.username && (
              <span id="username-error" className="form-error">{errors.username}</span>
            )}
          </div>

          <div className="login__field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'password-error' : undefined}
            />
            {errors.password && (
              <span id="password-error" className="form-error">{errors.password}</span>
            )}
          </div>

          <div className="login__row">
            <a href="#forgot-password" onClick={(event) => event.preventDefault()}>
              Forgot Password?
            </a>
          </div>

          {formError && <div className="login__form-error">{formError}</div>}

          <Button type="submit" size="lg" isLoading={isSubmitting} className="login__submit">
            Log In
          </Button>
        </form>

        <p className="login__hint">Demo credentials: <strong>demo</strong> / <strong>demo1234</strong></p>
      </div>
    </div>
  )
}