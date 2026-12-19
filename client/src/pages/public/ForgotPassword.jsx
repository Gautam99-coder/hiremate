import { useState } from 'react'
import { Link } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import ThemeToggle from '../../components/common/ThemeToggle'
import api from '../../services/api'
import { validateEmail } from '../../utils/formValidation'

export default function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [emailError, setEmailError] = useState('')

  const submit = async event => {
    event.preventDefault()
    const msg = validateEmail(email)
    setEmailError(msg)
    if (msg) return

    setLoading(true)
    setError('')
    try {
      await api.post('/auth/forgot-password', { email })
      setSubmitted(true)
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to send reset instructions. Please retry.')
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
        <h1 className="text-2xl font-semibold text-slate-900">Reset your password</h1>
        <p className="mt-2 text-sm text-slate-500">Enter your email and we’ll send a secure reset link if an account is registered.</p>
        {submitted ? (
          <p role="status" className="mt-5 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-800">
            If an account matches that email, reset instructions will be emailed if delivery is available. Links expire in 30 minutes.
          </p>
        ) : (
          <form noValidate onSubmit={submit} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-slate-700" htmlFor="forgot-email">Email address</label>
            <input id="forgot-email" type="email" required autoComplete="email" value={email} onChange={event => { const val = event.target.value; setEmail(val); if (emailError) setEmailError(validateEmail(val)) }} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600" />
            {emailError && <span role="alert" className="block text-xs font-medium text-[#B84A44]">{emailError}</span>}
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button disabled={loading} className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60">
              {loading ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}
        <Link to="/login" className="mt-6 inline-block text-sm font-medium text-blue-700">Back to sign in</Link>
      </section>
    </main>
  )
}
