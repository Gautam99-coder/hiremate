
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, Briefcase, Building2, Send } from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

export default function JobDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [job, setJob] = useState(null)
  const [resumeUrl, setResumeUrl] = useState('')
  const [coverLetter, setCoverLetter] = useState('')
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const { data } = await api.get(`/jobs/${id}`)
        setJob(data.job)
      } catch (err) {
        setError(err.response?.data?.message || 'Unable to load job')
      } finally {
        setLoading(false)
      }
    }

    fetchJob()
  }, [id])

  const handleApply = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')
    setApplying(true)

    try {
      await api.post('/applications', {
        jobId: id,
        resumeUrl,
        coverLetter
      })

      setMessage('Application submitted successfully!')

      setTimeout(() => {
        navigate('/candidate/applications')
      }, 1200)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Failed to submit application'
      )
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout role="candidate">
        <p className="text-slate-500">Loading job details...</p>
      </DashboardLayout>
    )
  }

  if (!job) {
    return (
      <DashboardLayout role="candidate">
        <p className="text-red-600">{error || 'Job not found'}</p>
        <button
          onClick={() => navigate('/candidate/jobs')}
          className="mt-4 text-blue-600"
        >
          Back to jobs
        </button>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="candidate">
      <button
        onClick={() => navigate('/candidate/jobs')}
        className="flex items-center gap-2 text-slate-500 hover:text-blue-600 mb-6"
      >
        <ArrowLeft size={18} />
        Back to jobs
      </button>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {job.title}
              </h1>

              <p className="text-slate-500 mt-2 flex items-center gap-2">
                <Building2 size={17} />
                {job.companyName}
              </p>
            </div>

            <span className="h-fit bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
              {job.status}
            </span>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-slate-500 mt-6">
            <span className="flex items-center gap-2">
              <MapPin size={17} /> {job.location}
            </span>

            <span className="flex items-center gap-2">
              <Briefcase size={17} /> {job.employmentType}
            </span>

            <span>{job.workplace}</span>
          </div>

          <hr className="my-6 border-slate-200" />

          <h2 className="font-bold text-lg">Job Description</h2>
          <p className="text-slate-600 whitespace-pre-line leading-7 mt-3">
            {job.description}
          </p>

          {job.skills?.length > 0 && (
            <div className="mt-7">
              <h2 className="font-bold text-lg">Required Skills</h2>
              <div className="flex flex-wrap gap-2 mt-3">
                {job.skills.map((skill, index) => (
                  <span
                    key={index}
                    className="bg-slate-100 text-slate-700 px-3 py-2 rounded-lg text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {job.requirements?.length > 0 && (
            <div className="mt-7">
              <h2 className="font-bold text-lg">Requirements</h2>
              <ul className="list-disc pl-5 mt-3 space-y-2 text-slate-600">
                {job.requirements.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 h-fit">
          <h2 className="text-xl font-bold">Apply for this job</h2>
          <p className="text-sm text-slate-500 mt-2">
            Submit your application to the recruiter.
          </p>

          <form onSubmit={handleApply} className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Resume URL (optional)
              </label>

              <input
                type="url"
                value={resumeUrl}
                onChange={(e) => setResumeUrl(e.target.value)}
                placeholder="https://example.com/resume.pdf"
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Cover Letter
              </label>

              <textarea
                rows={6}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell the recruiter why you're suitable for this role..."
                className="w-full border border-slate-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-y"
              />
            </div>

            {error && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            {message && (
              <p className="text-sm text-green-600">{message}</p>
            )}

            <button
              type="submit"
              disabled={applying || Boolean(message)}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold"
            >
              <Send size={17} />
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  )
}
