import { useState } from 'react'

function Icon({ name }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></>,
    profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    logout: <><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/><path d="M14 4h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
  }

  return <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>
}

function readStoredUser() {
  for (const key of ['medicosync_user', 'auth_user', 'user']) {
    const value = window.localStorage.getItem(key)
    if (!value) continue
    try {
      return JSON.parse(value)
    } catch {
      return null
    }
  }
  return null
}

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const storedUser = readStoredUser()
  const name = storedUser?.name || storedUser?.full_name || 'Patient Account'
  const role = storedUser?.role ? `${storedUser.role.charAt(0).toUpperCase()}${storedUser.role.slice(1)}` : 'Patient'
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'PA'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">+</span>
          <span>Medico<span>Sync</span></span>
        </div>

        <p className="nav-section-label">Patient workspace</p>
        <nav className="primary-nav" aria-label="Patient navigation">
          <a className="nav-item" href="#dashboard"><Icon name="grid"/><span>Patient Dashboard</span></a>
          <a className="nav-item active" href="#health-profile" aria-current="page"><Icon name="profile"/><span>Health Profile</span></a>
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar" aria-hidden="true">{initials}</div>
          <div className="user-copy"><strong>{name}</strong><span>{role}</span></div>
          <button className="sidebar-logout" type="button" aria-label="Logout" onClick={() => window.dispatchEvent(new CustomEvent('medicosync:logout'))}>
            <Icon name="logout"/>
          </button>
        </div>
      </aside>

      {menuOpen && <button className="sidebar-backdrop" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      <div className="workspace">
        <header className="topbar">
          <button className="mobile-menu" type="button" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu"/></button>
          <div className="workspace-title">
            <strong>MedicoSync</strong>
            <span>Patient workspace</span>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" type="button" aria-label="Search"><Icon name="search"/></button>
            <button className="icon-button" type="button" aria-label="Notifications"><Icon name="bell"/><span className="notification-dot"/></button>
          </div>
        </header>
        <div className="workspace-content">{children}</div>
      </div>
    </div>
  )
}
