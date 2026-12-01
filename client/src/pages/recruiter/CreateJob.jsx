
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Sparkles,
  Loader2,
  BriefcaseBusiness,
  WandSparkles,
  CheckCircle2
} from 'lucide-react'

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
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [aiMessage, setAiMessage] = useState('')

  const update = (e) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))

    setError('')
  }

  // Generate job description using Groq AI
  const handleGenerateAI = async () => {
    if (!form.title.trim() || form.title.trim().length < 3) {
      setError('Enter a valid job title before generating.')
      return
    }

    setGenerating(true)
    setError('')
    setAiMessage('')

    try {
      const response = await api.post('/jobs/generate-description', {
        title: form.title,
        companyName: form.companyName,
        employmentType: form.employmentType,
        workplace: form.workplace,
        skills: form.skills
          .split(',')
          .map(skill => skill.trim())
          .filter(Boolean),
        experience: 'Not specified',
        additionalDetails: `Location: ${form.location || 'Not specified'}`
      })

      const generated = response.data.generated

      setForm(prev => ({
        ...prev,
        description: generated.description || prev.description,
        skills: Array.isArray(generated.skills)
          ? generated.skills.join(', ')
          : prev.skills,
        requirements: Array.isArray(generated.requirements)
          ? generated.requirements.join('\n')
          : prev.requirements
      }))

      setAiMessage('AI content generated! Review and edit it before publishing.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'AI generation failed. Please try again.'
      )
    } finally {
      setGenerating(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setAiMessage('')

    try {
      await api.post('/jobs', {
        ...form,
        skills: form.skills
          .split(',')
          .map(s => s.trim())
          .filter(Boolean),
        requirements: form.requirements
          .split('\n')
          .map(s => s.trim())
          .filter(Boolean),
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

  const inputClass =
    'w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500'

  return (
    <DashboardLayout role="recruiter">
      <div className="max-w-3xl mx-auto pb-10">

        <div className="mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 text-blue-600 rounded-xl">
              <BriefcaseBusiness size={24} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Create a job posting
              </h1>
              <p className="text-slate-500 mt-1">
                Find the right people for your company.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
        >

          {/* Job title */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Job title *
            </label>

            <input
              name="title"
              required
              minLength={3}
              maxLength={120}
              value={form.title}
              onChange={update}
              placeholder="e.g. MERN Stack Developer"
              className={inputClass}
            />
          </div>

          {/* Company and location */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Company name *
              </label>

              <input
                name="companyName"
                required
                value={form.companyName}
                onChange={update}
                placeholder="Company name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Location *
              </label>

              <input
                name="location"
                required
                value={form.location}
                onChange={update}
                placeholder="Rajkot, India"
                className={inputClass}
              />
            </div>
          </div>

          {/* Employment */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Employment type
              </label>

              <select
                name="employmentType"
                value={form.employmentType}
                onChange={update}
                className={inputClass}
              >
                {['Full-time', 'Part-time', 'Contract', 'Internship'].map(v => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Workplace
              </label>

              <select
                name="workplace"
                value={form.workplace}
                onChange={update}
                className={inputClass}
              >
                {['On-site', 'Remote', 'Hybrid'].map(v => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </div>
          </div>

          {/* AI generator */}
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-100 text-blue-600 rounded-xl">
                <Sparkles size={22} />
              </div>

              <div className="flex-1">
                <h2 className="font-bold text-slate-900">
                  AI Job Description Generator
                </h2>

                <p className="text-sm text-slate-600 mt-1">
                  Generate a professional job description, required skills
                  and candidate requirements using AI.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGenerateAI}
              disabled={generating || !form.title.trim()}
              className="mt-5 w-full flex justify-center items-center gap-2 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
            >
              {generating ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Generating with AI...
                </>
              ) : (
                <>
                  <WandSparkles size={19} />
                  Generate with AI
                </>
              )}
            </button>

            {aiMessage && (
              <p className="flex items-center gap-2 text-sm text-green-700 mt-3">
                <CheckCircle2 size={17} />
                {aiMessage}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Job description *
            </label>

            <textarea
              name="description"
              required
              minLength={30}
              maxLength={10000}
              rows={8}
              value={form.description}
              onChange={update}
              placeholder="Describe the role, responsibilities and expectations..."
              className={inputClass}
            />
            <p className="text-xs text-slate-400 mt-2">
              You can edit AI-generated content before publishing.
            </p>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Required skills
            </label>

            <input
              name="skills"
              value={form.skills}
              onChange={update}
              placeholder="React, Node.js, MongoDB, Express"
              className={inputClass}
            />

            <p className="text-xs text-slate-400 mt-2">
              Separate skills using commas.
            </p>
          </div>

          {/* Requirements */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Requirements
            </label>

            <textarea
              name="requirements"
              rows={5}
              value={form.requirements}
              onChange={update}
              placeholder={'B.Tech or equivalent degree\nExperience with REST APIs'}
              className={inputClass}
            />

            <p className="text-xs text-slate-400 mt-2">
              Write one requirement per line.
            </p>
          </div>

          {/* Salary */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium mb-2">
                Minimum salary (optional)
              </label>

              <input
                type="number"
                min="0"
                name="salaryMin"
                value={form.salaryMin}
                onChange={update}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Maximum salary (optional)
              </label>

              <input
                type="number"
                min="0"
                name="salaryMax"
                value={form.salaryMax}
                onChange={update}
                className={inputClass}
              />
            </div>
          </div>

          {/* Publication status */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Publication status
            </label>

            <select
              name="status"
              value={form.status}
              onChange={update}
              className={inputClass}
            >
              <option value="published">Publish immediately</option>
              <option value="draft">Save as draft</option>
            </select>
          </div>

          {/* Error */}
          {error && (
            <p className="text-red-600 bg-red-50 rounded-lg p-3 text-sm">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || generating}
            className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-60 transition"
          >
            {loading ? 'Creating...' : 'Create job posting'}
          </button>

        </form>
      </div>
    </DashboardLayout>
  )
}
