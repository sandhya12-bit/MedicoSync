import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../useAuth'

export function LandingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  return (
    <main className="landing">
      <nav className="top-nav">
        <Link className="brand" to="/">
          <span className="brand-mark">M</span>
          <span>MedicoSync</span>
        </Link>
        <div className="nav-actions">
          {user ? (
            <button className="outline-button" onClick={() => navigate(`/${user.role}`)}>My Dashboard</button>
          ) : (
            <>
              <Link className="outline-button" to="/login">Login</Link>
              <Link className="primary-button compact" to="/register">Get started</Link>
            </>
          )}
        </div>
      </nav>
      <section className="landing-hero">
        <div className="hero-copy">
          <span className="eyebrow">Personal healthcare, made simple</span>
          <h1>Manage your health information with confidence.</h1>
          <p>MedicoSync brings healthcare details, family support and clear access together in one secure place.</p>
          <div className="hero-actions">
            <Link className="primary-button" to="/register">Register as Patient</Link>
            <Link className="outline-button" to="/register/caregiver">Register as Caregiver</Link>
          </div>
        </div>
        <div className="hero-card" aria-label="MedicoSync dashboard preview">
          <div className="preview-header"><span /><span /><span /></div>
          <div className="preview-body">
            <div className="preview-sidebar" />
            <div className="preview-content">
              <div className="preview-title" />
              <div className="preview-grid">
                <div /><div /><div />
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

function Dashboard({ title, role }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link className="brand" to="/">
          <span className="brand-mark">M</span>
          <span>MedicoSync</span>
        </Link>
        <span className="role-label">{role} Dashboard</span>
        <button className="outline-button logout-button" onClick={signOut}>Logout</button>
      </aside>
      <section className="dashboard-content">
        <h1>{title}</h1>
        <p>Welcome, {user?.name}.</p>
        <div className="dashboard-card">
          <h2>Authentication successful</h2>
          <p>Your account role is <strong>{user?.role}</strong>.</p>
        </div>
      </section>
    </main>
  )
}

export function PatientDashboard() {
  return <Dashboard title="Patient Dashboard" role="Patient" />
}

export function CaregiverDashboard() {
  return <Dashboard title="Caregiver Dashboard" role="Caregiver" />
}

export function AdminDashboard() {
  return <Dashboard title="Admin Dashboard" role="Admin" />
}
