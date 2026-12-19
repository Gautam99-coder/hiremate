import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import SessionUnavailable from './SessionUnavailable'
import CalmLoader from './CalmLoader'

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading, sessionError, retrySession } = useAuth()
  const location = useLocation()

  if (loading) {
    return <CalmLoader label="Checking your session…" />
  }

  if (sessionError) return <SessionUnavailable message={sessionError} onRetry={retrySession} />

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
