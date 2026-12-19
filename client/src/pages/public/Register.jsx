
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import ThemeToggle from '../../components/common/ThemeToggle'
import { validateEmail, validateFullName, validatePassword } from '../../utils/formValidation'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [sent, setSent] = useState(false)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: searchParams.get('role') === 'recruiter' ? 'recruiter' : 'candidate'
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = {
      name: validateFullName(form.name),
      email: validateEmail(form.email),
      password: validatePassword(form.password, { min: 8, max: 72 })
    }
    setFieldErrors(nextErrors)
    if (nextErrors.name || nextErrors.email || nextErrors.password) return

    setError('')
    setLoading(true)

    try {
      const data = await register(form)
      if (data?.verified) {
        navigate('/login', { replace: true, state: { message: data.message || 'Account created. You can sign in now.' } })
        return
      }
      setSent(true)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-slate-50 flex items-center justify-center p-5">
      <Link to="/" className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:text-rose-700"><span aria-hidden="true">←</span> Back to home</Link>
      <div className="absolute right-4 top-4 z-10"><ThemeToggle/></div>
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">

        <div className="flex items-center gap-2 text-blue-600 mb-8">
          <BriefcaseBusiness size={28} />
          <span className="text-2xl font-bold">HireMate</span>
        </div>

        <h1 className="text-3xl font-bold text-slate-900">
          Create your account
        </h1>

        <p className="text-slate-500 mt-2 mb-7">
          Join HireMate and discover new opportunities.
        </p>

        {sent ? <div role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">Account created. Check <strong>{form.email}</strong> for a verification link. You must verify your email before signing in. The link expires in 24 hours.</div> : <form noValidate onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label htmlFor="register-name" className="text-sm font-medium">Full name</label>
            <input
              id="register-name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={80}
              value={form.name}
              onChange={(e) => {
                const val = e.target.value
                setForm({ ...form, name: val })
                if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: validateFullName(val) }))
              }}
              placeholder="Your name"
              className="w-full mt-2 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {fieldErrors.name && (
              <span role="alert" className="mt-1.5 block text-xs font-medium text-[#B84A44]">
                {fieldErrors.name}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="register-email" className="text-sm font-medium">Email address</label>
            <input
              id="register-email"
              autoComplete="email"
              type="email"
              required
              value={form.email}
              onChange={(e) => {
                const val = e.target.value
                setForm({ ...form, email: val })
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: validateEmail(val) }))
              }}
              placeholder="you@example.com"
              className="w-full mt-2 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {fieldErrors.email && (
              <span role="alert" className="mt-1.5 block text-xs font-medium text-[#B84A44]">
                {fieldErrors.email}
              </span>
            )}
          </div>

          <div>
            <label htmlFor="register-password" className="text-sm font-medium">Password</label>
            <input
              id="register-password"
              autoComplete="new-password"
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={form.password}
              onChange={(e) => {
                const val = e.target.value
                setForm({ ...form, password: val })
                if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: validatePassword(val, { min: 8, max: 72 }) }))
              }}
              placeholder="At least 8 characters"
              className="w-full mt-2 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
            {fieldErrors.password && (
              <span role="alert" className="mt-1.5 block text-xs font-medium text-[#B84A44]">
                {fieldErrors.password}
              </span>
            )}
          </div>

          <div>
            <label className="text-sm font-medium">I want to join as</label>
            <select
              value={form.role}
              onChange={(e) => setForm({
                ...form,
                role: e.target.value
              })}
              className="w-full mt-2 border border-slate-200 rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="candidate">Job seeker / Candidate</option>
              <option value="recruiter">Recruiter / Employer</option>
            </select>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              {error}
            </p>
          )}

          <button
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>}

        <p className="text-sm text-center text-slate-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 font-semibold">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
