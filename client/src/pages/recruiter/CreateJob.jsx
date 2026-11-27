
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

const initialForm = {
  title: '',
  companyName: '',
  location: '',
  employmentType: 'Full-time',
  workplace: 'Remote',
  description: '',
  skills: '',
  requirements: '',
  salaryMin: '',
  salaryMax: '',
  status: 'published'
}

export default function CreateJob() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const update = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await api.post('/jobs', {
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        requirements: form.requirements.split('\n').map(s => s.trim()).filter(Boolean),
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null
      })

      navigate('/recruiter/jobs')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to create job')
    } finally {
      setLoading(false)
    }
  }

  const inputClass = 'w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <DashboardLayout role="recruiter">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-900">
          Create a job posting
        </h1>
        <p className="text-slate-500 mt-2 mb-8">
          Find the right people for your company.
        </p>

        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">

          <div>
            <label className="block text-sm font-medium mb-2">Job title</label>
            <input name="title" required minLength={3} maxLength={120} value={form.title} onChange={update} placeholder="e.g. MERN Stack Developer" className={inputClass} />
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">Company name</label>
              <input name="companyName" required value={form.companyName} onChange={update} placeholder="Company name" className={inputClass} />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Location</label>
              <input name="location" required value={form.location} onChange={update} placeholder="Rajkot, India" className={inputClass} />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">Employment type</label>
              <select name="employmentType" value={form.employmentType} onChange={update} className={inputClass}>
                {['Full-time', 'Part-time', 'Contract', 'Internship'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Workplace</label>
              <select name="workplace" value={form.workplace} onChange={update} className={inputClass}>
                {['On-site', 'Remote', 'Hybrid'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Job description</label>
            <textarea name="description" required minLength={30} maxLength={10000} rows={6} value={form.description} onChange={update} placeholder="Describe the role, responsibilities and expectations..." className={inputClass} />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Required skills</label>
            <input name="skills" value={form.skills} onChange={update} placeholder="React, Node.js, MongoDB, Express" className={inputClass} />
            <p className="text-xs text-slate-400 mt-2">Separate skills using commas.</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Requirements</label>
            <textarea name="requirements" rows={4} value={form.requirements} onChange={update} placeholder={'B.Tech or equivalent degree\nExperience with REST APIs'} className={inputClass} />
            <p className="text-xs text-slate-400 mt-2">Write one requirement per line.</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">Minimum salary (optional)</label>
              <input type="number" min="0" name="salaryMin" value={form.salaryMin} onChange={update} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Maximum salary (optional)</label>
              <input type="number" min="0" name="salaryMax" value={form.salaryMax} onChange={update} className={inputClass} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Publication status</label>
            <select name="status" value={form.status} onChange={update} className={inputClass}>
              <option value="published">Publish immediately</option>
              <option value="draft">Save as draft</option>
            </select>
          </div>

          {error && <p className="text-red-600 bg-red-50 rounded-lg p-3 text-sm">{error}</p>}

          <button disabled={loading} className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60">
            {loading ? 'Creating...' : 'Create job posting'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  )
}
