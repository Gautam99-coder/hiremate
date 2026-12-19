import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import SessionUnavailable from './SessionUnavailable'

export default function GuestRoute() {
  const { user, loading, sessionError, retrySession } = useAuth()
  if (loading) return <div className="grid min-h-screen place-items-center text-slate-500">Checking your session…</div>
  if (sessionError) return <SessionUnavailable message={sessionError} onRetry={retrySession}/>
  if (user) return <Navigate to="/" replace />
  return <Outlet />
}
