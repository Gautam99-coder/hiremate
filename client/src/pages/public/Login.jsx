
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness, Eye, EyeOff, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    email: '',
    password: ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { user } = await login(form)

      navigate(
        user.role === 'recruiter'
          ? '/recruiter/dashboard'
          : user.role === 'admin'
            ? '/admin/dashboard'
            : '/candidate/dashboard'
      )
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to login. Try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Email address
              </label>
              <input
                type="email"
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

            <div>
              <label className="block text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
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
