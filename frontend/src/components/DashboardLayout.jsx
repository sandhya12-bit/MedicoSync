import { Link, useNavigate } from 'react-router-dom'
import useAuth from '../useAuth'

function Icon({ name }) {
  const paths = {
    dashboard: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    health: <path d="M12 21s-7-4.35-7-10.2C5 7.6 7.1 5.5 9.8 5.5c1.3 0 2.2.55 2.2 1.55 0-1 0.9-1.55 2.2-1.55C16.9 5.5 19 7.6 19 10.8 19 16.65 12 21 12 21Zm-4-9h3V9h2v3h3v2h-3v3h-2v-3H8Z" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  }

  return (
    <svg className="layout-icon" viewBox="0 0 24 24" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

export default function DashboardLayout({ role, sectionLabel, navItems = [], activePath, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const signOut = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = (user?.name || role || 'User')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <main className="workspace-layout">
      <aside className="workspace-sidebar">
        <Link className="workspace-brand" to="/" aria-label="MedicoSync home">
          <span className="workspace-brand-mark">M</span>
          <span>MedicoSync</span>
        </Link>
        <div className="workspace-nav">
          <span className="workspace-section-label">{sectionLabel}</span>
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`workspace-nav-link ${activePath === item.to ? 'active' : ''}`}
              aria-current={activePath === item.to ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
        <div className="workspace-user">
          <div className="workspace-avatar" aria-hidden="true">{initials}</div>
          <div className="workspace-user-copy">
            <strong>{user?.name || 'User'}</strong>
            <span>{role}</span>
          </div>
          <button type="button" className="workspace-user-logout" onClick={signOut}>Logout</button>
        </div>
      </aside>

      <section className="workspace-main">
        <header className="workspace-topbar">
          <div>
            <strong>{role} workspace</strong>
            <span>Personal healthcare information</span>
          </div>
          <div className="workspace-topbar-actions">
            <button type="button" className="workspace-icon-button" aria-label="Search">
              <Icon name="search" />
            </button>
            <button type="button" className="workspace-icon-button" aria-label="Notifications">
              <Icon name="bell" />
            </button>
          </div>
        </header>
        <div className="workspace-content">{children}</div>
      </section>
    </main>
  )
}
