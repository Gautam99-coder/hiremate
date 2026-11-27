
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Briefcase, MapPin, CalendarDays } from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

const statusStyles = {
  applied: 'bg-blue-50 text-blue-700',
  reviewing: 'bg-amber-50 text-amber-700',
  shortlisted: 'bg-green-50 text-green-700',
  rejected: 'bg-red-50 text-red-700',
  hired: 'bg-emerald-100 text-emerald-800'
}

export default function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const { data } = await api.get('/applications/mine')
        setApplications(data.applications || [])
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load applications'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchApplications()
  }, [])

  return (
    <DashboardLayout role="candidate">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          My Applications
        </h1>
        <p className="text-slate-500 mt-1">
          Track the progress of your job applications.
        </p>
      </div>

      {loading && (
        <p className="text-slate-500">Loading applications...</p>
      )}

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      {!loading && !error && applications.length === 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <Briefcase size={40} className="mx-auto text-slate-300" />

          <h2 className="font-bold text-lg mt-4">
            No applications yet
          </h2>

          <p className="text-slate-500 mt-2">
            Find a job that matches your skills and apply today.
          </p>

          <Link
            to="/candidate/jobs"
            className="inline-block mt-5 bg-blue-600 text-white px-5 py-3 rounded-xl"
          >
            Explore Jobs
          </Link>
        </div>
      )}

      <div className="space-y-4">
        {applications.map((application) => {
          const job = application.job

          return (
            <div
              key={application._id}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {job?.title || 'Job no longer available'}
                  </h2>

                  <p className="text-slate-500 mt-1">
                    {job?.companyName || 'Company unavailable'}
                  </p>

                  <div className="flex flex-wrap gap-4 text-sm text-slate-500 mt-4">
                    <span className="flex items-center gap-2">
                      <MapPin size={16} />
                      {job?.location || 'Location unavailable'}
                    </span>

                    <span className="flex items-center gap-2">
                      <Briefcase size={16} />
                      {job?.employmentType || 'Not specified'}
                    </span>

                    <span className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      Applied {new Date(application.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div>
                  <span
                    className={`inline-block px-3 py-2 rounded-full text-sm font-medium capitalize ${
                      statusStyles[application.status] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {application.status}
                  </span>
                </div>
              </div>

              {application.coverLetter && (
                <p className="text-sm text-slate-500 mt-5 border-t pt-4">
                  <strong className="text-slate-700">Your cover letter:</strong>{' '}
                  {application.coverLetter}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </DashboardLayout>
  )
}
