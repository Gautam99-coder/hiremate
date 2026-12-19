import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import ThemeToggle from '../../components/common/ThemeToggle'
import api from '../../services/api'
import { validatePassword } from '../../utils/formValidation'

export default function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const token = params.get('token')

  const submit = async event => {
    event.preventDefault()
    setError('')
    const nextErrors = {
      password: validatePassword(password, { min: 8, max: 72 }),
      confirm: password !== confirm ? 'Passwords do not match.' : ''
    }
    setFieldErrors(nextErrors)
    if (nextErrors.password || nextErrors.confirm) return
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
        <form noValidate onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="new-password">New password</label>
            <input id="new-password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={password} onChange={event => { const val = event.target.value; setPassword(val); if (fieldErrors.password) setFieldErrors(prev => ({ ...prev, password: validatePassword(val, { min: 8, max: 72 }) })) }} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            {fieldErrors.password && <span role="alert" className="mt-1.5 block text-xs font-medium text-[#B84A44]">{fieldErrors.password}</span>}
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="confirm-password">Confirm password</label>
            <input id="confirm-password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={confirm} onChange={event => { const val = event.target.value; setConfirm(val); if (fieldErrors.confirm) setFieldErrors(prev => ({ ...prev, confirm: password !== val ? 'Passwords do not match.' : '' })) }} className="w-full rounded-lg border border-slate-300 px-3 py-2.5" />
            {fieldErrors.confirm && <span role="alert" className="mt-1.5 block text-xs font-medium text-[#B84A44]">{fieldErrors.confirm}</span>}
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
