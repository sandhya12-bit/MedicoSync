import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../useAuth'
import './DashboardLayout.css'

function Icon({ name }) {
  const icons = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    profile: <><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></>,
    health: <><path d="M12 21s-7-4.35-7-10.2C5 7.6 7.1 5.5 9.8 5.5c1.3 0 2.2.55 2.2 1.55 0-1 .9-1.55 2.2-1.55C16.9 5.5 19 7.6 19 10.8 19 16.65 12 21 12 21Z"/><path d="M8 12h8M12 8v8"/></>,
    pill: <><rect x="5" y="3" width="14" height="18" rx="7" transform="rotate(40 12 12)"/><path d="m8.5 15.5 7-7"/></>,
    document: <><path d="M6 3h9l3 3v15H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/></>,
    timeline: <><path d="M5 5v14M5 7h14M5 12h10M5 17h14"/><circle cx="5" cy="7" r="2"/><circle cx="5" cy="12" r="2"/><circle cx="5" cy="17" r="2"/></>,
    spark: <><path d="m12 3 1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.6v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z"/></>,
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
  }
  return <svg className="layout-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
}

export default function DashboardLayout({ role, navItems = [], activePath, children }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  const closeMenu = () => setMenuOpen(false)

  const signOut = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const initials = (user?.name || role || 'User').split(/\s+/).filter(Boolean).map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  const patientNav = [
    { label: 'Overview', to: '/patient', icon: 'overview' },
    { label: 'My profile', to: '/patient/health-profile', icon: 'profile' },
    { label: 'Health information', icon: 'health' },
    { label: 'Medications', icon: 'pill' },
    { label: 'Prescriptions', icon: 'document' },
    { label: 'Visits & follow-ups', icon: 'calendar' },
    { label: 'Health timeline', icon: 'timeline' },
    { label: 'Smart summary', icon: 'spark', ai: true },
  ]
  const caregiverNav = [
    { label: 'Overview', to: '/caregiver', icon: 'overview' },
    { label: 'My profile', to: '/caregiver/profile', icon: 'profile' },
    { label: 'Patients', icon: 'profile' },
    { label: 'Appointments', icon: 'calendar' },
  ]
  const normalizedRole = String(role).toLowerCase()
  const links = normalizedRole === 'patient' ? patientNav : normalizedRole === 'caregiver' ? caregiverNav : navItems
  const sectionLabel = normalizedRole === 'patient' ? 'PATIENT WORKSPACE' : normalizedRole === 'caregiver' ? 'CAREGIVER WORKSPACE' : `${role} WORKSPACE`

  const sidebar = (
    <aside className={`workspace-sidebar ${menuOpen ? 'open' : ''}`}>
      <Link className="workspace-brand" to="/" aria-label="MedicoSync home">
        <span className="workspace-brand-mark"><span aria-hidden="true">+</span></span>
        <span>MedicoSync</span>
      </Link>
      <div className="workspace-nav">
        <span className="workspace-section-label">{sectionLabel}</span>
        {links.map((item) => item.to ? (
          <NavLink key={`${item.label}-${item.to}`} to={item.to} end={item.to === '/patient' || item.to === '/caregiver'} onClick={closeMenu} className={({ isActive }) => `workspace-nav-link ${(isActive || (item.to === '/patient/health-profile' && activePath === item.to)) ? 'active' : ''}`}>
            <Icon name={item.icon || 'overview'} /><span>{item.label}</span>{item.ai && <span className="nav-ai">AI</span>}
          </NavLink>
        ) : (
          <span key={item.label} className="workspace-nav-link placeholder" aria-disabled="true"><Icon name={item.icon}/><span>{item.label}</span>{item.ai && <span className="nav-ai">AI</span>}</span>
        ))}
        <div className="workspace-nav-divider" />
        <span className="workspace-nav-link placeholder" aria-disabled="true"><Icon name="bell"/><span>Notifications</span><span className="nav-notifications">3</span></span>
        <span className="workspace-nav-link placeholder" aria-disabled="true"><Icon name="settings"/><span>Settings</span></span>
      </div>
      <div className="workspace-user-wrap">
        <button type="button" className="workspace-user" aria-expanded={userMenuOpen} onClick={() => setUserMenuOpen(!userMenuOpen)}>
          <span className="workspace-avatar" aria-hidden="true">{initials}</span>
          <span className="workspace-user-copy"><strong>{user?.name || 'User'}</strong><span>{role}</span></span>
          <Icon name="chevron"/>
        </button>
        {userMenuOpen && <div className="workspace-user-menu"><button type="button" onClick={signOut}>Logout</button></div>}
      </div>
    </aside>
  )

  return (
    <main className="workspace-layout">
      {sidebar}
      {menuOpen && <button className="workspace-sidebar-backdrop" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
      <section className="workspace-main">
        <header className="workspace-topbar">
          <button className="workspace-mobile-menu" type="button" aria-label="Open navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon name="menu"/></button>
          <span className="workspace-topbar-title">Your secure healthcare workspace</span>
          <div className="workspace-topbar-actions">
            <button type="button" className="workspace-icon-button" aria-label="Search"><Icon name="search"/></button>
            <button type="button" className="workspace-icon-button notification" aria-label="Notifications"><Icon name="bell"/><span /></button>
          </div>
        </header>
        <div className="workspace-content">{children}</div>
      </section>
    </main>
  )
}
