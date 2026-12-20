import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import api from '../api'
import useAuth from '../useAuth'
import './AuthPages.css'

const serverErrors = (error) => error.response?.data?.errors || {}
const firstError = (error) => error.response?.data?.message || error.message || 'Unable to complete the request.'

function AuthCard({ title, subtitle, children }) {
  return (
    <main className="auth-page">
      <Link className="brand brand-auth" to="/"><span className="brand-mark">M</span><span>MedicoSync</span></Link>
      <section className="auth-card"><h1>{title}</h1>{subtitle && <p className="auth-subtitle">{subtitle}</p>}{children}</section>
    </main>
  )
}

function FieldError({ id, errors, name }) {
  const message = errors[name]?.[0] || errors[name]
  return message ? <span id={id} className="field-error" role="alert">{message}</span> : null
}

function dashboardFor(role) {
  return role === 'admin' ? '/admin' : role === 'caregiver' ? '/caregiver' : '/patient'
}

export function LoginPage() {
  const { user, login, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '', remember: false })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState(location.state?.success || '')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) return <Navigate to={dashboardFor(user.role)} replace />

  const update = (event) => {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    const clientErrors = {}
    if (!form.email.trim()) clientErrors.email = ['Email is required.']
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) clientErrors.email = ['Enter a valid email address.']
    if (!form.password) clientErrors.password = ['Password is required.']
    setErrors(clientErrors)
    setMessage('')
    if (Object.keys(clientErrors).length) return
    setSubmitting(true)
    try {
      const signedInUser = await login(form)
      const from = location.state?.from
      navigate(from && from !== '/login' ? from : dashboardFor(signedInUser.role), { replace: true })
    } catch (error) {
      const validation = serverErrors(error)
      setErrors(validation)
      if (!Object.keys(validation).length) setMessage(firstError(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to access your MedicoSync account">
      {message && <div className="alert success" role="status">{message}</div>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="email">Email address</label>
        <input className={errors.email ? 'input-error' : ''} id="email" name="email" type="email" value={form.email} onChange={update} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} />
        <FieldError id="email-error" errors={errors} name="email" />
        <label htmlFor="password">Password</label>
        <input className={errors.password ? 'input-error' : ''} id="password" name="password" type="password" value={form.password} onChange={update} autoComplete="current-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? 'password-error' : undefined} />
        <FieldError id="password-error" errors={errors} name="password" />
        <div className="form-row">
          <label className="checkbox-label"><input name="remember" type="checkbox" checked={form.remember} onChange={update} />Remember me</label>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        <button className="primary-button" type="submit" disabled={submitting} aria-busy={submitting}>{submitting ? 'Logging in...' : 'Login'}</button>
      </form>
      <p className="auth-footer">Do not have an account? <Link to="/register">Register</Link></p>
    </AuthCard>
  )
}

export function RegisterPage({ role = 'patient' }) {
  const { user, register, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  if (!loading && user) return <Navigate to={dashboardFor(user.role)} replace />

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    if (submitting) return
    const clientErrors = {}
    if (!form.name.trim()) clientErrors.name = ['Full name is required.']
    if (!form.email.trim()) clientErrors.email = ['Email is required.']
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) clientErrors.email = ['Enter a valid email address.']
    if (!form.password) clientErrors.password = ['Password is required.']
    else if (form.password.length < 8) clientErrors.password = ['Password must be at least 8 characters.']
    if (!form.password_confirmation) clientErrors.password_confirmation = ['Password confirmation is required.']
    else if (form.password !== form.password_confirmation) clientErrors.password_confirmation = ['Passwords do not match.']
    setErrors(clientErrors)
    setMessage('')
    if (Object.keys(clientErrors).length) return
    setSubmitting(true)
    try {
      await register({ ...form, role })
      if (localStorage.getItem('medicosync_token')) navigate(dashboardFor(role), { replace: true })
      else navigate('/login', { replace: true, state: { success: 'Registration successful. Please log in.' } })
    } catch (error) {
      const validation = serverErrors(error)
      setErrors(validation)
      if (!Object.keys(validation).length) setMessage(firstError(error))
    } finally {
      setSubmitting(false)
    }
  }
  const label = role === 'caregiver' ? 'Caregiver' : 'Patient'
  return (
    <AuthCard title={`Create ${label} account`} subtitle="Set up your personal healthcare account">
      {message && <div className="alert error" role="alert">{message}</div>}
      <form onSubmit={submit} noValidate>
        {[
          ['name','Full name','text','name'],
          ['email','Email address','email','email'],
          ['password','Password','password','new-password'],
          ['password_confirmation','Confirm password','password','new-password'],
        ].map(([name, text, type, autoComplete]) => (
          <div key={name}>
            <label htmlFor={name}>{text}</label>
            <input className={errors[name] ? 'input-error' : ''} id={name} name={name} type={type} value={form[name]} onChange={update} autoComplete={autoComplete} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} />
            <FieldError id={`${name}-error`} errors={errors} name={name} />
          </div>
        ))}
        <button className="primary-button" type="submit" disabled={submitting} aria-busy={submitting}>{submitting ? 'Creating account...' : 'Register account'}</button>
      </form>
      <p className="auth-footer">Already registered? <Link to="/login">Login</Link></p>
    </AuthCard>
  )
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [kind, setKind] = useState('success')
  const [submitting, setSubmitting] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    const clientErrors = {}
    if (!email.trim()) clientErrors.email = ['Email is required.']
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) clientErrors.email = ['Enter a valid email address.']
    setErrors(clientErrors)
    setMessage('')
    if (Object.keys(clientErrors).length) return
    setSubmitting(true)
    try {
      const { data } = await api.post('/auth/forgot-password', { email })
      setKind('success')
      setMessage(data.message)
    } catch (error) {
      setErrors(serverErrors(error))
      setKind('error')
      setMessage(Object.keys(serverErrors(error)).length ? '' : firstError(error))
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <AuthCard title="Forgot password" subtitle="We will send a secure reset link to your email">
      {message && <div className={`alert ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{message}</div>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="email">Email address</label>
        <input className={errors.email ? 'input-error' : ''} id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        <FieldError id="email-error" errors={errors} name="email" />
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Sending...' : 'Send reset link'}</button>
      </form>
      <p className="auth-footer"><Link to="/login">Back to login</Link></p>
    </AuthCard>
  )
}

export function ResetPasswordPage() {
  const { token } = useParams()
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({ email: searchParams.get('email') || '', password: '', password_confirmation: '' })
  const [errors, setErrors] = useState({})
  const [message, setMessage] = useState('')
  const [kind, setKind] = useState('success')
  const [submitting, setSubmitting] = useState(false)
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  const submit = async (event) => {
    event.preventDefault()
    const clientErrors = {}
    if (!form.email.trim()) clientErrors.email = ['Email is required.']
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) clientErrors.email = ['Enter a valid email address.']
    if (!form.password) clientErrors.password = ['Password is required.']
    else if (form.password.length < 8) clientErrors.password = ['Password must be at least 8 characters.']
    if (form.password_confirmation !== form.password) clientErrors.password_confirmation = ['Passwords do not match.']
    setErrors(clientErrors)
    setMessage('')
    if (Object.keys(clientErrors).length) return
    setSubmitting(true)
    try {
      const { data } = await api.post('/auth/reset-password', { ...form, token })
      setKind('success')
      setMessage(data.message)
    } catch (error) {
      const validation = serverErrors(error)
      setErrors(validation)
      setKind('error')
      if (!Object.keys(validation).length) setMessage(firstError(error))
      else setMessage('')
    } finally {
      setSubmitting(false)
    }
  }
  return (
    <AuthCard title="Reset password" subtitle="Choose a new secure password">
      {message && <div className={`alert ${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{message}</div>}
      <form onSubmit={submit} noValidate>
        <label htmlFor="email">Email address</label>
        <input className={errors.email ? 'input-error' : ''} id="email" name="email" type="email" value={form.email} onChange={update} />
        <FieldError id="email-error" errors={errors} name="email" />
        <label htmlFor="password">New password</label>
        <input className={errors.password ? 'input-error' : ''} id="password" name="password" type="password" value={form.password} onChange={update} autoComplete="new-password" />
        <FieldError id="password-error" errors={errors} name="password" />
        <label htmlFor="password_confirmation">Confirm password</label>
        <input className={errors.password_confirmation ? 'input-error' : ''} id="password_confirmation" name="password_confirmation" type="password" value={form.password_confirmation} onChange={update} autoComplete="new-password" />
        <FieldError id="password-confirmation-error" errors={errors} name="password_confirmation" />
        <button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Resetting...' : 'Reset password'}</button>
      </form>
      <p className="auth-footer"><Link to="/login">Back to login</Link></p>
    </AuthCard>
  )
}
