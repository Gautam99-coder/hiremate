
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, Eye, EyeOff, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/useAuth'
import GoogleSignInButton from '../../components/common/GoogleSignInButton'
import ThemeToggle from '../../components/common/ThemeToggle'

export default function Login() {
  const { login, googleSignIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [verificationSent, setVerificationSent] = useState(false)

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const handleGoogle = async (credential, role) => {
    await googleSignIn(credential, role)
    navigate(location.state?.from || '/', { replace: true })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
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
      <Link to="/" className="absolute left-5 top-5 z-10 inline-flex items-center gap-2 rounded-lg bg-white/90 px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:text-rose-700"><span aria-hidden="true">←</span> Back to home</Link>
      <div className="absolute right-4 top-4 z-10"><ThemeToggle/></div>
      <div className="hidden lg:flex lg:w-1/2 bg-blue-700 p-16 flex-col justify-between text-white">
        <div className="flex items-center gap-3">
          <BriefcaseBusiness size={30} />
          <span className="text-2xl font-bold">HireMate</span>
        </div>

        <div>
          <Sparkles size={34} className="mb-6 text-blue-200" />
          <h1 className="text-5xl font-bold leading-tight">
            Better hiring.
            <br />
            Better careers.
          </h1>
          <p className="mt-6 text-blue-100 text-lg max-w-md">
            One intelligent platform connecting great companies
            with exceptional talent.
          </p>
        </div>

        <p className="text-sm text-blue-200">
          HireMate · AI-powered recruitment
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

          <form onSubmit={handleSubmit} className="space-y-5">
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
                onChange={(e) => setForm({
                  ...form,
                  email: e.target.value
                })}
                placeholder="you@example.com"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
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
                  onChange={(e) => setForm({
                    ...form,
                    password: e.target.value
                  })}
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

          <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200"/>OR CONTINUE WITH<span className="h-px flex-1 bg-slate-200"/></div>
          <GoogleSignInButton onCredential={handleGoogle} onError={setError}/>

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
