import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import SessionUnavailable from './SessionUnavailable'
import CalmLoader from './CalmLoader'

export default function GuestRoute() {
  const { user, loading, sessionError, retrySession } = useAuth()
  if (loading) return <CalmLoader label="Checking your session…" />
  if (sessionError) return <SessionUnavailable message={sessionError} onRetry={retrySession} />
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
