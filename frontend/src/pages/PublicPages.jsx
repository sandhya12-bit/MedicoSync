import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../useAuth'
import DashboardLayout from '../components/DashboardLayout'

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
  const { user } = useAuth()
  const dashboardPath = `/${role.toLowerCase()}`
  return (
    <DashboardLayout
      role={role}
      sectionLabel={`${role.toUpperCase()} WORKSPACE`}
      navItems={[{ to: dashboardPath, icon: 'dashboard', label: `${role} Dashboard` }]}
      activePath={dashboardPath}
    >
      <div className="workspace-page-heading">
        <div><span className="workspace-pill">{role} workspace</span><h1>{title}</h1><p>Welcome, {user?.name}.</p></div>
      </div>
      <section className="workspace-card">
        <h2>Authentication successful</h2>
        <p>Your account role is <strong>{user?.role}</strong>.</p>
      </section>
    </DashboardLayout>
  )
}

export function PatientDashboard() {
  const { user } = useAuth()
  return (
    <DashboardLayout
      role="Patient"
      sectionLabel="PATIENT WORKSPACE"
      navItems={[
        { to: '/patient', icon: 'dashboard', label: 'Patient Dashboard' },
        { to: '/patient/health-profile', icon: 'health', label: 'Health Profile' },
      ]}
      activePath="/patient"
    >
      <div className="workspace-page-heading">
        <div><span className="workspace-pill">Patient workspace</span><h1>Patient Dashboard</h1><p>Welcome, {user?.name || 'Patient'}.</p></div>
      </div>
      <section className="workspace-card patient-dashboard-card">
        <div className="workspace-card-icon">HP</div>
        <h2>Patient Health Profile</h2>
        <p>View and manage your personal medical health information.</p>
        <Link className="workspace-primary-action" to="/patient/health-profile">Open Health Profile</Link>
      </section>
    </DashboardLayout>
  )
}

export function CaregiverDashboard() {
  const { user } = useAuth()
  return (
    <DashboardLayout role="Caregiver" navItems={[{ to:'/caregiver', icon:'overview', label:'Overview' }]} activePath="/caregiver">
      <div className="workspace-page-heading">
        <div><span className="workspace-pill">Caregiver workspace</span><h1>Caregiver Dashboard</h1><p>Welcome, {user?.name}.</p></div>
      </div>
      <section className="workspace-card patient-dashboard-card">
        <h2>Caregiver profile</h2>
        <p>Keep your personal and professional details accurate.</p>
        <Link className="workspace-primary-action" to="/caregiver/profile">Open My Profile</Link>
      </section>
    </DashboardLayout>
  )
}

export function AdminDashboard() {
  return <Dashboard title="Admin Dashboard" role="Admin" />
}
