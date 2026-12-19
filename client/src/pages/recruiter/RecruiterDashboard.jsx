
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  BriefcaseBusiness,
  Users,
  UserCheck,
  Clock,
  Plus,
  Sparkles
} from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

export default function RecruiterDashboard() {
  const navigate = useNavigate()
  const [jobs, setJobs] = useState([])
  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])
  const [jobStats, setJobStats] = useState({})
  const [applicationStats, setApplicationStats] = useState({})
  const [applicationTotal, setApplicationTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.get('/jobs/mine'), api.get('/applications/recruiter'), api.get('/interview-schedules/recruiter')])
      .then(([jobResponse, applicationResponse, interviewResponse]) => {
        setJobs(jobResponse.data.jobs || [])
        setJobStats(jobResponse.data.stats || {})
        setApplications(applicationResponse.data.applications || [])
        setApplicationStats(applicationResponse.data.stats || {})
        setApplicationTotal(applicationResponse.data.total ?? applicationResponse.data.applications?.length ?? 0)
        setInterviews(interviewResponse.data.interviews || [])
      })
      .catch(err => setError(err.response?.data?.message || 'Unable to load hiring activity.'))
      .finally(() => setLoading(false))
  }, [])

  const upcomingInterviews = interviews.filter(interview => interview.status === 'scheduled' && new Date(interview.scheduledAt) >= new Date())
  const stats = [
    { label: 'Active Jobs', value: jobStats.published ?? jobs.filter(job => job.status === 'published').length, icon: BriefcaseBusiness },
    { label: 'Total Applicants', value: applicationTotal, icon: Users },
    { label: 'Shortlisted', value: applicationStats.shortlisted ?? applications.filter(application => application.status === 'shortlisted').length, icon: UserCheck },
    { label: 'Upcoming Interviews', value: upcomingInterviews.length, icon: Clock }
  ]

  return (
    <DashboardLayout role="recruiter">
      <div className="flex flex-wrap justify-between gap-4 items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Recruiter Overview
          </h1>

          <p className="text-slate-500 mt-1">
            Manage your hiring pipeline and discover talent.
          </p>
        </div>

        <button
          onClick={() => navigate('/recruiter/jobs/new')}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition-colors"
        >
          <Plus size={18} />
          Post a Job
        </button>
      </div>

      {error && <div role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white border border-slate-200 rounded-2xl p-5"
          >
            <div className="flex justify-between">
              <span className="text-sm text-slate-500">{label}</span>
              <Icon size={20} className="text-blue-600" />
            </div>

            <h2 className="text-3xl font-bold mt-5 text-slate-900">
              {loading ? '—' : value}
            </h2>
          </div>
        ))}
      </div>

      <div className="grid xl:grid-cols-3 gap-6 mt-8">
        <div className="xl:col-span-2 bg-white border border-slate-200 rounded-2xl p-6">
          <h3 className="font-bold text-lg text-slate-900">
            Recent Applications
          </h3>

          {loading ? <div className="py-16 text-center text-sm text-slate-500">Loading applicants…</div> : applications.length === 0 ? <div className="py-16 text-center">
            <Users size={38} className="mx-auto text-slate-300" />

            <p className="font-semibold text-slate-700 mt-4">
              No applicants yet
            </p>

            <p className="text-sm text-slate-400 mt-2">
              Applications to your job postings will appear here.
            </p>
          </div> : <div className="mt-4 divide-y divide-slate-100">{applications.slice(0, 5).map(application => <div key={application._id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-medium text-slate-900">{application.candidate?.name || 'Candidate'}</p><p className="text-sm text-slate-500">{application.job?.title || 'Position'} · {new Date(application.createdAt).toLocaleDateString()}</p></div><span className="text-xs capitalize text-slate-500">{application.status}</span></div>)}</div>}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <Sparkles className="text-blue-600 mb-4" size={25} />

          <h3 className="font-bold text-lg text-slate-900">
            AI Recruitment Assistant
          </h3>

          <p className="text-sm text-slate-500 leading-6 mt-3">
            Analyze resumes, discover matching talent and streamline
            your recruitment workflow.
          </p>

          <button onClick={() => navigate('/recruiter/interview-studio')} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700 hover:bg-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600">
            Open Interview Studio <Sparkles size={16}/>
          </button>
        </div>
      </div>
    </DashboardLayout>
  )
}
