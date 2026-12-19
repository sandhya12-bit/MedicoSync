import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import api from '../api'
import useAuth from '../useAuth'

function getErrors(error) {
  return error.response?.data?.errors ?? {}
}

function AuthCard({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <Link className="brand brand-auth" to="/">
        <span className="brand-mark">M</span>
        <span>MedicoSync</span>
      </Link>
      <section className="auth-card">
        <h1>{title}</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        {children}
      </section>
    </main>
  )
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const update = (event) => {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setErrors({})
    setMessage('')

    try {
      const user = await login(form)
      const destination = location.state?.from
      if (destination && destination !== '/login') {
        navigate(destination, { replace: true })
      } else {
        navigate(`/${user.role}`, { replace: true })
      }
    } catch (error) {
      const validationErrors = getErrors(error)
      setErrors(validationErrors)
      setMessage(
        Object.keys(validationErrors).length
          ? ''
          : error.response?.data?.message || 'Unable to log in.',
      )
    }
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to access your MedicoSync account">
      {message && <div className="alert error" role="alert">{message}</div>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email" />
        {errors.email && <span className="field-error">{errors.email[0]}</span>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={update} autoComplete="current-password" />
        {errors.password && <span className="field-error">{errors.password[0]}</span>}

        <div className="form-row">
          <label className="checkbox-label">
            <input name="remember" type="checkbox" checked={form.remember} onChange={update} />
            Remember me
          </label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button className="primary-button" type="submit">Login</button>
      </form>
      <p className="auth-footer">
        Do not have an account? <Link to="/register">Register</Link>
      </p>
    </AuthCard>
  )
}

export function RegisterPage({ role = 'patient' }) {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setErrors({})
    setMessage('')

    try {
      const user = await register({ ...form, role })
      navigate(`/${user.role}`, { replace: true })
    } catch (error) {
      setErrors(getErrors(error))
      setMessage(error.response?.data?.message || 'Unable to create your account.')
    }
  }

  const label = role === 'caregiver' ? 'Caregiver' : 'Patient'

  return (
    <AuthCard title={`Create ${label} account`} subtitle="Set up your personal healthcare account">
      {message && <div className="alert error" role="alert">{message}</div>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="name">Full name</label>
        <input id="name" name="name" value={form.name} onChange={update} autoComplete="name" />
        {errors.name && <span className="field-error">{errors.name[0]}</span>}

        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email" />
        {errors.email && <span className="field-error">{errors.email[0]}</span>}

        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={update} autoComplete="new-password" />
        {errors.password && <span className="field-error">{errors.password[0]}</span>}

        <label htmlFor="password_confirmation">Confirm password</label>
        <input id="password_confirmation" name="password_confirmation" type="password" value={form.password_confirmation} onChange={update} autoComplete="new-password" />
        {errors.password_confirmation && <span className="field-error">{errors.password_confirmation[0]}</span>}

        <button className="primary-button" type="submit">Register account</button>
      </form>
      <p className="auth-footer">
        Already registered? <Link to="/login">Login</Link>
      </p>
    </AuthCard>
  )
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    setErrors({})
    setMessage('')

    try {
      const { data } = await api.post('/auth/forgot-password', { email })
      setMessage(data.message)
    } catch (error) {
      setErrors(getErrors(error))
      setMessage(error.response?.data?.message || 'Unable to send reset link.')
    }
  }

  return (
    <AuthCard title="Forgot password" subtitle="We will send a secure reset link to your email">
      {message && <div className="alert success" role="status">{message}</div>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="email">Email address</label>
        <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        {errors.email && <span className="field-error">{errors.email[0]}</span>}
        <button className="primary-button" type="submit">Send reset link</button>
      </form>
      <p className="auth-footer"><Link to="/login">Back to login</Link></p>
    </AuthCard>
  )
}

export function ResetPasswordPage() {
  const { token } = useParams()
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({
    email: searchParams.get('email') || '',
    password: '',
    password_confirmation: '',
  })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setErrors({})
    setMessage('')

    try {
      const { data } = await api.post('/auth/reset-password', { ...form, token })
      setMessage(data.message)
    } catch (error) {
      setErrors(getErrors(error))
      setMessage(error.response?.data?.message || 'Unable to reset password.')
    }
  }

  return (
    <AuthCard title="Reset password" subtitle="Choose a new secure password">
      {message && <div className="alert success" role="status">{message}</div>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" value={form.email} onChange={update} />
        {errors.email && <span className="field-error">{errors.email[0]}</span>}
        <label htmlFor="password">New password</label>
        <input id="password" name="password" type="password" value={form.password} onChange={update} />
        {errors.password && <span className="field-error">{errors.password[0]}</span>}
        <label htmlFor="password_confirmation">Confirm password</label>
        <input id="password_confirmation" name="password_confirmation" type="password" value={form.password_confirmation} onChange={update} />
        <button className="primary-button" type="submit">Reset password</button>
      </form>
      <p className="auth-footer"><Link to="/login">Back to login</Link></p>
    </AuthCard>
  )
}
