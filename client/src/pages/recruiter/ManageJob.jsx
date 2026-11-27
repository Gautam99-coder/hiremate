
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, MapPin, Trash2, BriefcaseBusiness } from 'lucide-react'

import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

export default function ManageJobs() {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchJobs = async () => {
    try {
      const { data } = await api.get('/jobs/mine')
      setJobs(data.jobs)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load jobs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
  }, [])

  const deleteJob = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return

    try {
      await api.delete(`/jobs/${id}`)
      setJobs(current => current.filter(job => job._id !== id))
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete job')
    }
  }

  return (
    <DashboardLayout role="recruiter">
      <div className="flex justify-between items-center flex-wrap gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Manage Jobs</h1>
          <p className="text-slate-500 mt-1">
            Create and manage your job postings.
          </p>
        </div>

        <Link
          to="/recruiter/jobs/new"
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl font-semibold"
        >
          <Plus size={18} /> Create Job
        </Link>
      </div>

      {error && (
        <p className="bg-red-50 text-red-600 p-3 rounded-xl mb-5">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-slate-500">Loading jobs...</p>
      ) : jobs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <BriefcaseBusiness className="mx-auto text-slate-300" size={40} />
          <h3 className="font-semibold mt-4">No jobs posted yet</h3>
          <p className="text-sm text-slate-500 mt-2">
            Create your first job to start receiving applications.
          </p>
          <Link to="/recruiter/jobs/new" className="inline-block mt-5 text-blue-600 font-semibold">
            Post your first job
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job._id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-wrap justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg">{job.title}</h3>
                <p className="text-sm text-slate-500 mt-1">
                  {job.companyName}
                </p>

                <div className="flex flex-wrap gap-3 mt-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <MapPin size={14} /> {job.location}
                  </span>
                  <span>{job.employmentType}</span>
                  <span>{job.workplace}</span>
                  <span className="capitalize">{job.status}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to={`/recruiter/jobs/${job._id}/edit`}
                  className="text-sm text-blue-600 font-semibold"
                >
                  Edit
                </Link>

                <button
                  onClick={() => deleteJob(job._id)}
                  className="text-red-500 p-2 hover:bg-red-50 rounded-lg"
                  aria-label={`Delete ${job.title}`}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}
