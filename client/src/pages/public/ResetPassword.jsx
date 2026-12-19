import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import ThemeToggle from '../../components/common/ThemeToggle'
import api from '../../services/api'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const token = params.get('token')

  const submit = async event => {
    event.preventDefault()
    setError('')
    if (password !== confirm) {
      setError('Passwords do not match.')
      return
    }
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { token, password })
      navigate('/login', { replace: true, state: { message: 'Password reset. Please sign in.' } })
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to reset your password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center bg-slate-50 p-5">
      <div className="absolute right-4 top-4"><ThemeToggle /></div>
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <Link to="/login" className="mb-7 inline-flex items-center gap-2 font-bold text-blue-700">
          <BriefcaseBusiness /> HireMate
        </Link>
        <h1 className="text-2xl font-semibold text-slate-900">Choose a new password</h1>
        <p className="mt-2 text-sm text-slate-500">Use at least 8 characters. Reset links expire after 30 minutes.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="new-password">New password</label>
            <input id="new-password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="confirm-password">Confirm password</label>
            <input id="confirm-password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={confirm} onChange={event => setConfirm(event.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" />
          </div>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button disabled={loading || !token} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-60">
            {loading ? 'Updating…' : 'Reset password'}
          </button>
          {!token && <p role="alert" className="text-sm text-red-700">This reset link is missing its token. Request another link.</p>}
        </form>
      </section>
    </main>
  )
}
