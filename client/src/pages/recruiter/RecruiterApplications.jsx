
import { useEffect, useState } from 'react'
import { Users, MapPin, Briefcase, ExternalLink } from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

const statuses = [
  'applied',
  'reviewing',
  'shortlisted',
  'rejected',
  'hired'
]

export default function RecruiterApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('all')

  const fetchApplications = async () => {
    try {
      const { data } = await api.get('/applications/recruiter')
      setApplications(data.applications || [])
      setError('')
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load applicants'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  const handleStatusChange = async (applicationId, status) => {
    setUpdatingId(applicationId)
    setError('')

    try {
      await api.patch(`/applications/${applicationId}/status`, {
        status
      })

      setApplications((current) =>
        current.map((application) =>
          application._id === applicationId
            ? { ...application, status }
            : application
        )
      )
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update application'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredApplications = applications.filter((application) =>
    filter === 'all' ? true : application.status === filter
  )

  return (
    <DashboardLayout role="recruiter">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manage Applicants
          </h1>
          <p className="text-slate-500 mt-1">
            Review candidates and manage your hiring pipeline.
          </p>
        </div>

        <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-xl flex items-center gap-2">
          <Users size={20} />
          <strong>{applications.length} Applicants</strong>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-slate-300 rounded-xl px-4 py-3 bg-white"
        >
          <option value="all">All Applications</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </option>
          ))}
        </select>

        <button
          onClick={() => {
            setLoading(true)
            fetchApplications()
          }}
          className="border border-slate-300 rounded-xl px-4 py-3 hover:bg-slate-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="text-red-600 mb-4">{error}</p>
      )}

      {loading && (
        <p className="text-slate-500">Loading applicants...</p>
      )}

      {!loading && filteredApplications.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Users size={40} className="mx-auto text-slate-300" />

          <h2 className="font-bold text-lg mt-4">
            No applicants found
          </h2>

          <p className="text-slate-500 mt-2">
            Applications submitted to your published jobs will appear here.
          </p>
        </div>
      )}

      <div className="space-y-4">
        {filteredApplications.map((application) => (
          <div
            key={application._id}
            className="bg-white border border-slate-200 rounded-2xl p-5"
          >
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <h2 className="font-bold text-lg text-slate-900">
                  {application.candidate?.name || 'Candidate'}
                </h2>

                <p className="text-sm text-slate-500 mt-1">
                  {application.candidate?.email || 'Email unavailable'}
                </p>

                <div className="mt-4 space-y-2 text-sm text-slate-500">
                  <p className="flex items-center gap-2">
                    <Briefcase size={16} />
                    {application.job?.title || 'Job unavailable'}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={16} />
                    {application.job?.location || 'Location unavailable'}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 min-w-44">
                <label className="text-xs font-medium text-slate-500">
                  APPLICATION STATUS
                </label>

                <select
                  value={application.status}
                  disabled={updatingId === application._id}
                  onChange={(e) =>
                    handleStatusChange(application._id, e.target.value)
                  }
                  className="border border-slate-300 rounded-xl px-3 py-3 bg-white disabled:opacity-50"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </option>
                  ))}
                </select>

                {updatingId === application._id && (
                  <span className="text-xs text-blue-600">
                    Updating...
                  </span>
                )}

                {application.resumeUrl && (
                  <a
                    href={application.resumeUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 text-blue-600 text-sm hover:underline"
                  >
                    View Resume <ExternalLink size={15} />
                  </a>
                )}
              </div>
            </div>

            {application.coverLetter && (
              <div className="mt-5 border-t pt-4">
                <h3 className="font-semibold text-sm text-slate-700">
                  Cover Letter
                </h3>
                <p className="text-sm text-slate-600 mt-2 whitespace-pre-line">
                  {application.coverLetter}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </DashboardLayout>
  )
}
