
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BriefcaseBusiness } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'candidate'
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const { user } = await register(form)

      navigate(
        user.role === 'recruiter'
          ? '/recruiter/dashboard'
          : '/candidate/dashboard'
      )
    } catch (err) {
      setError(
        err.response?.data?.message || 'Registration failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-5">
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

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="text-sm font-medium">Full name</label>
            <input
              required
              minLength={2}
              maxLength={80}
              value={form.name}
              onChange={(e) => setForm({
                ...form,
                name: e.target.value
              })}
              placeholder="Your name"
              className="w-full mt-2 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Email address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({
                ...form,
                email: e.target.value
              })}
              placeholder="you@example.com"
              className="w-full mt-2 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              required
              minLength={8}
              maxLength={72}
              value={form.password}
              onChange={(e) => setForm({
                ...form,
                password: e.target.value
              })}
              placeholder="At least 8 characters"
              className="w-full mt-2 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />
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
        </form>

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
