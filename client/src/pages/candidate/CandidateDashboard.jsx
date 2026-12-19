import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BriefcaseBusiness, FileText, Clock, Sparkles, CalendarDays } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import { useAuth } from '../../context/useAuth'
import api from '../../services/api'

const getError = error => error.response?.data?.message || 'Unable to load dashboard data.'

export default function CandidateDashboard() {
  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [applicationTotal, setApplicationTotal] = useState(0)
  const [applicationStats, setApplicationStats] = useState({})
  const [interviews, setInterviews] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/applications/mine'), api.get('/interview-schedules/mine')])
      .then(([applicationResponse, interviewResponse]) => {
        setApplications(applicationResponse.data.applications || [])
        setApplicationTotal(applicationResponse.data.total ?? applicationResponse.data.applications?.length ?? 0)
        setApplicationStats(applicationResponse.data.stats || {})
        setInterviews(interviewResponse.data.interviews || [])
      })
      .catch(err => setError(getError(err)))
      .finally(() => setLoading(false))
  }, [])

  const upcomingInterviews = interviews.filter(interview =>
    interview.status === 'scheduled' && new Date(interview.scheduledAt) >= new Date()
  )
  const stats = [
    { label: 'Applications', value: applicationTotal, icon: BriefcaseBusiness },
    { label: 'In review', value: (applicationStats.applied ?? applications.filter(app => app.status === 'applied').length) + (applicationStats.reviewing ?? applications.filter(app => app.status === 'reviewing').length), icon: Clock },
    { label: 'Shortlisted', value: applicationStats.shortlisted ?? applications.filter(app => app.status === 'shortlisted').length, icon: Sparkles },
    { label: 'Upcoming interviews', value: upcomingInterviews.length, icon: CalendarDays }
  ]
  const profileFields = [user?.name, user?.headline, user?.skills?.length, user?.avatar]
  const profileCompletion = Math.round(profileFields.filter(Boolean).length / profileFields.length * 100)

  return <DashboardLayout role="candidate">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-medium text-blue-700">Candidate workspace</p><h1 className="mt-1 text-2xl font-semibold text-slate-900">Your job search at a glance</h1><p className="mt-1 text-slate-500">Track applications, interviews, and your next career move.</p></div>
      <Link to="/candidate/jobs" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Explore jobs</Link>
    </div>
    {error && <div role="alert" className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ label, value, icon: Icon }) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex justify-between text-sm text-slate-500"><span>{label}</span><Icon size={19} className="text-blue-600"/></div><p className="mt-4 text-3xl font-semibold text-slate-900">{loading ? '—' : value}</p></div>)}
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-3">
      <section className="rounded-xl border border-slate-200 bg-white p-6 xl:col-span-2">
        <div className="flex items-center justify-between"><div><h2 className="font-semibold text-slate-900">Recent applications</h2><p className="mt-1 text-sm text-slate-500">Your latest application activity</p></div><Link to="/candidate/applications" className="text-sm font-medium text-blue-700">View all</Link></div>
        {loading ? <p className="py-12 text-center text-sm text-slate-500">Loading applications…</p> : applications.length ? <div className="mt-4 divide-y divide-slate-100">{applications.slice(0, 5).map(application => <div key={application._id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div><p className="font-medium text-slate-900">{application.job?.title || 'Job unavailable'}</p><p className="text-sm text-slate-500">{application.job?.companyName || 'Company'} · {new Date(application.createdAt).toLocaleDateString()}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium capitalize text-slate-600">{application.status}</span></div>)}</div> : <div className="py-12 text-center"><FileText size={34} className="mx-auto text-slate-300"/><p className="mt-3 font-medium text-slate-700">No applications yet</p><p className="mt-1 text-sm text-slate-500">Find a role that fits and your applications will appear here.</p></div>}
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="font-semibold text-slate-900">Profile completion</h2><p className="mt-1 text-sm text-slate-500">A complete profile helps recruiters understand your experience.</p>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${profileCompletion}%` }}/></div><p className="mt-2 text-sm font-semibold text-slate-700">{profileCompletion}% complete</p>
        <Link to="/candidate/resume-analysis" className="mt-6 flex items-center gap-2 text-sm font-medium text-blue-700"><Sparkles size={17}/> Review resume insights</Link>
        {upcomingInterviews.length > 0 && <Link to="/candidate/interviews" className="mt-3 block text-sm text-blue-700">Next interview: {upcomingInterviews[0].job?.title || 'View details'}</Link>}
      </section>
    </div>
  </DashboardLayout>
}
