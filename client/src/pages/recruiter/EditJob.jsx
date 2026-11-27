
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

export default function EditJob() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [form, setForm] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get(`/jobs/mine/${id}`)
      .then(({ data }) => {
        const job = data.job

        setForm({
          ...job,
          skills: job.skills.join(', '),
          requirements: job.requirements.join('\n'),
          salaryMin: job.salaryMin ?? '',
          salaryMax: job.salaryMax ?? ''
        })
      })
      .catch(() => setError('Unable to load this job'))
  }, [id])

  const update = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      await api.patch(`/jobs/${id}`, {
        title: form.title,
        companyName: form.companyName,
        location: form.location,
        employmentType: form.employmentType,
        workplace: form.workplace,
        description: form.description,
        skills: form.skills.split(',').map(x => x.trim()).filter(Boolean),
        requirements: form.requirements.split('\n').map(x => x.trim()).filter(Boolean),
        salaryMin: form.salaryMin === '' ? null : Number(form.salaryMin),
        salaryMax: form.salaryMax === '' ? null : Number(form.salaryMax),
        status: form.status
      })

      navigate('/recruiter/jobs')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update job')
    } finally {
      setLoading(false)
    }
  }

  if (!form) {
    return (
      <DashboardLayout role="recruiter">
        <p>{error || 'Loading job...'}</p>
      </DashboardLayout>
    )
  }

  const fields = [
    ['title', 'Job title'],
    ['companyName', 'Company name'],
    ['location', 'Location']
  ]

  const inputClass = 'w-full border border-slate-200 rounded-xl px-4 py-3'

  return (
    <DashboardLayout role="recruiter">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Edit Job</h1>

        <form onSubmit={submit} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          {fields.map(([name, label]) => (
            <div key={name}>
              <label className="block text-sm font-medium mb-2">{label}</label>
              <input name={name} required value={form[name]} onChange={update} className={inputClass} />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium mb-2">Employment type</label>
            <select name="employmentType" value={form.employmentType} onChange={update} className={inputClass}>
              {['Full-time', 'Part-time', 'Contract', 'Internship'].map(x => <option key={x}>{x}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Workplace</label>
            <select name="workplace" value={form.workplace} onChange={update} className={inputClass}>
              {['On-site', 'Remote', 'Hybrid'].map(x => <option key={x}>{x}</option>)}
            </select>
          </div>

          {['description', 'skills', 'requirements'].map(name => (
            <div key={name}>
              <label className="block text-sm font-medium mb-2 capitalize">{name}</label>
              <textarea name={name} required={name === 'description'} rows={name === 'description' ? 6 : 3} value={form[name]} onChange={update} className={inputClass} />
            </div>
          ))}

          <div className="grid grid-cols-2 gap-4">
            <input type="number" min="0" name="salaryMin" placeholder="Minimum salary" value={form.salaryMin} onChange={update} className={inputClass} />
            <input type="number" min="0" name="salaryMax" placeholder="Maximum salary" value={form.salaryMax} onChange={update} className={inputClass} />
          </div>

          <select name="status" value={form.status} onChange={update} className={inputClass}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
          </select>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button disabled={loading} className="w-full bg-blue-600 text-white rounded-xl py-3 font-semibold">
            {loading ? 'Saving...' : 'Save changes'}
          </button>
        </form>
      </div>
    </DashboardLayout>
  )
}
