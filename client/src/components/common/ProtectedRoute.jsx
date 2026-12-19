
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import SessionUnavailable from './SessionUnavailable'

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading, sessionError, retrySession } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-slate-500">
        Checking your session...
      </div>
    )
  }

  if (sessionError) return <SessionUnavailable message={sessionError} onRetry={retrySession}/>

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />
  }

  return <Outlet />
}

export default ProtectedRoute
