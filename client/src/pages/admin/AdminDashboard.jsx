import { useEffect, useState } from 'react'
import { Search, ShieldCheck, Users, BriefcaseBusiness, FileText, CalendarDays, RefreshCw } from 'lucide-react'
import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

const number = value => new Intl.NumberFormat().format(value || 0)

export default function AdminDashboard() {
  const [overview, setOverview] = useState(null)
  const [tab, setTab] = useState('overview')
  const [users, setUsers] = useState([])
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })

  const loadOverview = async () => {
    setLoading(true)
    setError('')
    try { const { data } = await api.get('/admin/overview'); setOverview(data.overview) }
    catch (e) { setError(e.response?.data?.message || 'Could not load platform overview') }
    finally { setLoading(false) }
  }

  const loadUsers = async () => {
    setLoading(true)
    setError('')
    try { const { data } = await api.get('/admin/users', { params: { search, role, page, limit: 50 } }); setUsers(data.users); setPagination(data.pagination) }
    catch (e) { setError(e.response?.data?.message || 'Could not load users') }
    finally { setLoading(false) }
  }

  const loadJobs = async () => {
    setLoading(true)
    setError('')
    try { const { data } = await api.get('/admin/jobs', { params: { search, status, page, limit: 50 } }); setJobs(data.jobs); setPagination(data.pagination) }
    catch (e) { setError(e.response?.data?.message || 'Could not load jobs') }
    finally { setLoading(false) }
  }

  useEffect(() => {
    if (tab !== 'overview') return
    api.get('/admin/overview')
      .then(({ data }) => setOverview(data.overview))
      .catch(e => setError(e.response?.data?.message || 'Could not load platform overview'))
      .finally(() => setLoading(false))
  }, [tab])
  useEffect(() => {
    if (tab !== 'users') return
    api.get('/admin/users', { params: { search, role, page, limit: 50 } })
      .then(({ data }) => { setUsers(data.users); setPagination(data.pagination) })
      .catch(e => setError(e.response?.data?.message || 'Could not load users'))
      .finally(() => setLoading(false))
  }, [tab, role, search, page])
  useEffect(() => {
    if (tab !== 'jobs') return
    api.get('/admin/jobs', { params: { search, status, page, limit: 50 } })
      .then(({ data }) => { setJobs(data.jobs); setPagination(data.pagination) })
      .catch(e => setError(e.response?.data?.message || 'Could not load jobs'))
      .finally(() => setLoading(false))
  }, [tab, status, search, page])

  const toggleUser = async user => {
    try { await api.patch(`/admin/users/${user._id}/active`, { isActive: !user.isActive }); setLoading(true); loadUsers() }
    catch (e) { setError(e.response?.data?.message || 'Could not update account') }
  }
  const updateJob = async (job, next) => {
    try { await api.patch(`/admin/jobs/${job._id}/status`, { status: next }); setLoading(true); loadJobs() }
    catch (e) { setError(e.response?.data?.message || 'Could not update listing') }
  }
  const verifyRecruiter = async (user, status) => {
    try {
      await api.patch(`/admin/users/${user._id}/verification`, { status })
      loadUsers()
    } catch (e) { setError(e.response?.data?.message || 'Could not update recruiter verification') }
  }

  const cards = overview ? [
    ['Users', overview.users, Users], ['Candidates', overview.candidates, Users],
    ['Recruiters', overview.recruiters, ShieldCheck], ['All jobs', overview.jobs, BriefcaseBusiness],
    ['Published jobs', overview.activeJobs, BriefcaseBusiness], ['Applications', overview.applications, FileText],
    ['Interviews', overview.interviews, CalendarDays]
  ] : []

  return <DashboardLayout role="admin">
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-medium text-blue-700">Platform administration</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">HireMate overview</h1><p className="mt-1 text-sm text-slate-500">Manage access, listings, and platform activity.</p></div>
        <button onClick={() => tab === 'overview' ? loadOverview() : tab === 'users' ? loadUsers() : loadJobs()} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"><RefreshCw size={16}/> Refresh</button>
      </div>
      <div className="flex gap-2 border-b border-slate-200">
        {['overview', 'users', 'jobs'].map(item => <button key={item} onClick={() => { setLoading(true); setPage(1); setTab(item); setError('') }} className={`border-b-2 px-4 py-3 text-sm font-medium capitalize ${tab === item ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>{item === 'overview' ? 'Overview & analytics' : item === 'users' ? 'User management' : 'Job moderation'}</button>)}
      </div>
      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
      {tab === 'overview' && <>
        {loading ? <p className="py-12 text-center text-slate-500">Loading platform data…</p> : <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([label, value, Icon]) => <div key={label} className="rounded-xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between text-sm text-slate-500"><span>{label}</span><Icon size={18} className="text-blue-700"/></div><p className="mt-3 text-2xl font-semibold text-slate-900">{number(value)}</p></div>)}</div>
          <div className="grid gap-5 lg:grid-cols-2">
            {[['Application funnel', overview?.funnel || []], ['Daily registrations (last 180 days)', overview?.trends?.users || []]].map(([title, rows]) => <section key={title} className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">{title}</h2>{rows.length ? <div className="mt-4 max-h-72 space-y-2 overflow-auto">{rows.map(row => <div key={row._id} className="flex justify-between border-b border-slate-100 py-2 text-sm"><span className="capitalize text-slate-600">{row._id}</span><strong className="text-slate-900">{number(row.count)}</strong></div>)}</div> : <p className="mt-4 text-sm text-slate-500">No records yet.</p>}</section>)}
          </div>
          <section className="rounded-xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">Recruiter activity</h2><div className="mt-4 divide-y divide-slate-100">{overview?.recruiterActivity?.length ? overview.recruiterActivity.map((row, i) => <div key={row._id || i} className="flex flex-wrap justify-between gap-2 py-3 text-sm"><span className="font-medium text-slate-800">{row.name || row.email || 'Recruiter'}</span><span className="text-slate-500">{row.jobs} jobs · {row.activeJobs} published</span></div>) : <p className="py-3 text-sm text-slate-500">No recruiter activity yet.</p>}</div></section>
        </>}
      </>}
      {(tab === 'users' || tab === 'jobs') && <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4"><label className="flex min-w-56 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3"><Search size={16} className="text-slate-400"/><input value={search} onChange={e => { setLoading(true); setPage(1); setSearch(e.target.value) }} onKeyDown={e => { if (e.key === 'Enter') { if (tab === 'users') loadUsers(); else loadJobs() } }} placeholder={`Search ${tab}…`} className="w-full py-2 text-sm outline-none"/></label>{tab === 'users' ? <select value={role} onChange={e => { setLoading(true); setPage(1); setRole(e.target.value) }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="">All roles</option><option value="candidate">Candidates</option><option value="recruiter">Recruiters</option><option value="admin">Admins</option></select> : <select value={status} onChange={e => { setLoading(true); setPage(1); setStatus(e.target.value) }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm"><option value="">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="closed">Closed</option></select>}<button onClick={() => { if (tab === 'users') loadUsers(); else loadJobs() }} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">Search</button></div>
        {loading ? <p className="p-10 text-center text-slate-500">Loading…</p> : tab === 'users' ? <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">User</th><th className="px-5 py-3">Role</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Company verification</th><th className="px-5 py-3">Joined</th><th className="px-5 py-3">Action</th></tr></thead><tbody className="divide-y divide-slate-100">{users.map(user => <tr key={user._id}><td className="px-5 py-4"><p className="font-medium text-slate-900">{user.name}</p><p className="text-slate-500">{user.email}</p>{user.companyName && <p className="mt-1 text-xs text-slate-500">{user.companyName} · {user.companyWebsite}</p>}</td><td className="px-5 py-4 capitalize text-slate-600">{user.role}</td><td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td><td className="px-5 py-4">{user.role === 'recruiter' ? <div className="flex items-center gap-2"><span className="text-xs capitalize text-slate-600">{user.recruiterVerification || 'unsubmitted'}</span>{user.recruiterVerification === 'pending' && <><button onClick={() => verifyRecruiter(user, 'verified')} className="text-xs font-semibold text-emerald-700">Approve</button><button onClick={() => verifyRecruiter(user, 'rejected')} className="text-xs font-semibold text-red-700">Reject</button></>}</div> : <span className="text-slate-300">—</span>}</td><td className="px-5 py-4 text-slate-500">{new Date(user.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><button disabled={user.role === 'admin' && user.isActive && users.filter(u => u.role === 'admin' && u.isActive).length === 1} onClick={() => toggleUser(user)} className="text-sm font-medium text-blue-700 disabled:text-slate-300">{user.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table>{!users.length && <p className="p-10 text-center text-sm text-slate-500">No users match this search.</p>}</div> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Listing</th><th className="px-5 py-3">Recruiter</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Created</th><th className="px-5 py-3">Moderate</th></tr></thead><tbody className="divide-y divide-slate-100">{jobs.map(job => <tr key={job._id}><td className="px-5 py-4"><p className="font-medium text-slate-900">{job.title}</p><p className="text-slate-500">{job.companyName} · {job.location}</p></td><td className="px-5 py-4 text-slate-600">{job.createdBy?.name || job.createdBy?.email || 'Unavailable'}</td><td className="px-5 py-4 capitalize text-slate-600">{job.status}</td><td className="px-5 py-4 text-slate-500">{new Date(job.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><select aria-label={`Moderate ${job.title}`} value={job.status} onChange={e => updateJob(job, e.target.value)} className="rounded border border-slate-200 px-2 py-1"><option value="published">Published</option><option value="draft">Draft</option><option value="closed">Closed</option></select></td></tr>)}</tbody></table>{!jobs.length && <p className="p-10 text-center text-sm text-slate-500">No jobs match this search.</p>}</div>}
      </section>}
      {(tab === 'users' || tab === 'jobs') && pagination.pages > 1 && <nav aria-label={`${tab} pages`} className="flex items-center justify-between gap-3"><p className="text-sm text-slate-500">Page {page} of {pagination.pages} · {pagination.total} records</p><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => { setLoading(true); setPage(value => value - 1) }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Previous</button><button type="button" disabled={page >= pagination.pages} onClick={() => { setLoading(true); setPage(value => value + 1) }} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Next</button></div></nav>}
    </div>
  </DashboardLayout>
}
