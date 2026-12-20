import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../useAuth'

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <div className="loading-page">Loading MedicoSync...</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  const role = String(user.role || '').toLowerCase()
  const allowedRoles = roles?.map((item) => String(item).toLowerCase())
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/" replace />
  return children
}
