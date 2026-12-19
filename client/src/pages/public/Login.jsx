
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import ThemeToggle from '../../components/common/ThemeToggle'
import { validateEmail, validatePassword } from '../../utils/formValidation'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [verificationSent, setVerificationSent] = useState(false)

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const nextErrors = {
      email: validateEmail(form.email),
      password: validatePassword(form.password, { min: 1 })
    }
    setFieldErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) return

    setError('')
    setLoading(true)

    try {
      await login(form)

      navigate(location.state?.from || '/', { replace: true })
    } catch (err) {
      if (err.response?.data?.code === 'EMAIL_NOT_VERIFIED') setVerificationSent(true)
      setError(
        err.response?.data?.message || 'Unable to login. Try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen bg-slate-50 flex">
      <div className="grain-overlay" aria-hidden="true" />
      <Link to="/" className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-full border border-[#EAE6DD] bg-white/90 px-3.5 py-2 text-sm font-medium text-[#232625] shadow-sm transition hover:bg-[#E8EFE8]"><span aria-hidden="true">←</span> Back to home</Link>
      <div className="absolute right-4 top-4 z-10"><ThemeToggle/></div>
      <div className="relative hidden lg:flex lg:w-1/2 overflow-hidden bg-[#EFEDF4] p-16 flex-col justify-between text-[#232625] border-r border-[#EAE6DD]">
        <div className="pointer-events-none absolute -left-20 top-20 h-72 w-72 rounded-full bg-[#FFB7B2]/40 blur-3xl animate-float" />
        <div className="pointer-events-none absolute -right-16 bottom-16 h-80 w-80 rounded-full bg-[#E8EFE8] blur-3xl animate-float-slow" />

        <div className="relative flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#FFB7B2] text-[#232625] shadow-sm">
            <BriefcaseBusiness size={20} />
          </span>
          <span className="text-2xl font-semibold tracking-tight">HireMate</span>
        </div>

        <div className="relative">
          <span className="font-hand text-3xl text-[#E58C86]">breathe easy</span>
          <h1 className="mt-2 text-5xl font-semibold leading-tight text-[#232625]">
            Better hiring.
            <br />
            Calmer careers.
          </h1>
          <p className="mt-6 text-[#4A4F4C] text-lg max-w-md leading-relaxed">
            One thoughtful platform connecting great teams
            with exceptional talent—without the noise.
          </p>
        </div>

        <p className="relative text-sm text-[#646A67]">
          HireMate · Human-centered recruiting
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-10 text-blue-700">
            <BriefcaseBusiness />
            <span className="text-2xl font-bold">HireMate</span>
          </div>

          <h2 className="text-3xl font-bold text-slate-900">
            Welcome back
          </h2>

          <p className="text-slate-500 mt-2 mb-8">
            Sign in to continue to your account.
          </p>
          {location.state?.message && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{location.state.message}</p>}

          <form noValidate onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium mb-2">
                Email address
              </label>
              <input
                type="email"
                id="login-email"
                autoComplete="email"
                required
                value={form.email}
                onChange={(e) => {
                  const val = e.target.value
                  setForm({ ...form, email: val })
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: validateEmail(val) }))
                }}
                placeholder="you@example.com"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
              {fieldErrors.email && (
                <span role="alert" className="mt-1.5 block text-xs font-medium text-[#B84A44]">
                  {fieldErrors.email}
                </span>
              )}
            </div>

            <div className="flex justify-end"><Link to="/forgot-password" className="text-sm font-medium text-blue-700 hover:text-blue-800">Forgot password?</Link></div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  autoComplete="current-password"
                  required
                  value={form.password}
                  onChange={(e) => {
                    const val = e.target.value
                    setForm({ ...form, password: val })
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: validatePassword(val, { min: 1 }) }))
                  }}
                  placeholder="Enter your password"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 pr-12 outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-4 top-3.5 text-slate-400"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {fieldErrors.password && (
                <span role="alert" className="mt-1.5 block text-xs font-medium text-[#B84A44]">
                  {fieldErrors.password}
                </span>
              )}
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
                {error}
              </p>
            )}
          {verificationSent && <button type="button" onClick={async () => { try { await import('../../services/api').then(({ default: api }) => api.post('/auth/resend-verification', { email: form.email })); setError('If an unverified account matches that email, a new verification link has been sent.') } catch { setError('Could not resend the verification email. Try again later.') } }} className="text-sm font-semibold text-blue-700 underline">Resend verification email</button>}

            <button
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl transition"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-8">
            Don't have an account?{' '}
            <Link to="/register" className="text-blue-600 font-semibold">
              Create account
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
