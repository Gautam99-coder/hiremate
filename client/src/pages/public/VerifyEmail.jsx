import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import ThemeToggle from '../../components/common/ThemeToggle'
import api from '../../services/api'

export default function VerifyEmail() {
  const [params] = useSearchParams()
  const token = params.get('token')
  const [status, setStatus] = useState(token ? 'loading' : 'error')
  const [message, setMessage] = useState(token ? 'Verifying your email…' : 'This verification link is missing its token.')

  useEffect(() => {
    if (!token) return
    let active = true
    api.post('/auth/verify-email', { token })
      .then(({ data }) => { if (active) { setStatus('success'); setMessage(data.message) } })
      .catch(error => { if (active) { setStatus('error'); setMessage(error.response?.data?.message || 'Unable to verify this email. Request a new link.') } })
    return () => { active = false }
  }, [token])

  return <main className="relative grid min-h-screen place-items-center bg-slate-50 p-5">
    <div className="absolute right-4 top-4"><ThemeToggle /></div>
    <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <div className="mb-7 inline-flex items-center gap-2 font-bold text-blue-700"><BriefcaseBusiness /> HireMate</div>
      <h1 className="text-2xl font-semibold text-slate-900">Email verification</h1>
      <p role={status === 'error' ? 'alert' : 'status'} className={`mt-3 rounded-lg p-3 text-sm ${status === 'error' ? 'bg-red-50 text-red-800' : status === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-50 text-slate-700'}`}>{message}</p>
      {status === 'success' && <Link to="/login" className="mt-5 block w-full rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold text-white">Continue to sign in</Link>}
      {status === 'error' && <Link to="/register" className="mt-5 block text-sm font-semibold text-blue-700 underline">Create an account or request a new verification link</Link>}
    </section>
  </main>
}
