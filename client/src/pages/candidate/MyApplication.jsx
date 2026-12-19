
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase,
  MapPin,
  CalendarDays,
  Search,
  Clock,
  CheckCircle2,
  XCircle,
  FileText,
  ArrowRight,
  SlidersHorizontal,
  Video,
  RefreshCw
} from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

const statusStyles = {
  applied: 'bg-blue-50 text-blue-700 border-blue-200',
  reviewing: 'bg-amber-50 text-amber-700 border-amber-200',
  shortlisted: 'bg-green-50 text-green-700 border-green-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  selected: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  hired: 'bg-emerald-50 text-emerald-700 border-emerald-200'
}

const statusLabels = {
  applied: 'Applied',
  reviewing: 'Under Review',
  shortlisted: 'Shortlisted',
  rejected: 'Rejected',
  selected: 'Selected',
  hired: 'Hired'
}

const formatDate = (date) => {
  if (!date) return 'Date unavailable'

  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  })
}

const getStatusLabel = (status) => {
  return statusLabels[status] ||
    status?.replaceAll('_', ' ') ||
    'Unknown'
}

function ApplicationTimeline({ status }) {
  const stages = [
    { key: 'applied', label: 'Applied' },
    { key: 'reviewing', label: 'Reviewing' },
    { key: 'shortlisted', label: 'Shortlisted' },
    { key: 'selected', label: 'Selected' }
  ]

  if (status === 'rejected') {
    return (
      <div className="mt-5 rounded-xl bg-red-50 border border-red-100 p-4">
        <div className="flex items-center gap-2 text-red-700 font-semibold">
          <XCircle size={18} />
          Application not selected
        </div>
        <p className="text-sm text-red-600 mt-1">
          This application has been closed. Keep applying for other opportunities.
        </p>
      </div>
    )
  }

  const currentIndex = status === 'hired'
    ? 3
    : stages.findIndex(stage => stage.key === status)

  const activeIndex = currentIndex === -1 ? 0 : currentIndex

  return (
    <div className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-4">
        Application progress
      </p>

      <div className="flex items-start w-full">
        {stages.map((stage, index) => {
          const completed = index <= activeIndex
          const active = index === activeIndex

          return (
            <div
              key={stage.key}
              className="flex-1 flex flex-col items-center relative"
            >
              {index !== 0 && (
                <div
                  className={`absolute right-1/2 top-3 h-0.5 w-full ${
                    index <= activeIndex
                      ? 'bg-green-500'
                      : 'bg-slate-200'
                  }`}
                />
              )}

              <div
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center ${
                  completed
                    ? 'bg-green-500 text-white'
                    : 'bg-slate-200 text-slate-400'
                } ${active ? 'ring-4 ring-green-100' : ''}`}
              >
                {completed ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <span className="text-[10px]">{index + 1}</span>
                )}
              </div>

              <span
                className={`text-[10px] sm:text-xs mt-2 text-center ${
                  completed
                    ? 'text-green-700 font-semibold'
                    : 'text-slate-400'
                }`}
              >
                {stage.label}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <h3 className="text-2xl font-bold text-slate-900 mt-2">
            {value}
          </h3>
        </div>

        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  )
}

export default function MyApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ page: 1, limit: 20, pages: 1, total: 0 })
  const [statusStats, setStatusStats] = useState({})
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(async () => {
      setLoading(true); setError('')
      try {
        const params = { page, limit: 20, search, ...(selectedStatus !== 'all' ? { status: selectedStatus } : {}) }
        const { data } = await api.get('/applications/mine', { params })
        if (active) {
          setApplications(data.applications || [])
          setPagination({ page, limit: 20, pages: data.pagination?.pages || 1, total: data.total || 0 })
          setStatusStats(data.stats || {})
        }
      } catch (err) { if (active) setError(err.response?.data?.message || 'Unable to load applications. Please try again.') }
      finally { if (active) setLoading(false) }
    }, 150)
    return () => { active = false; window.clearTimeout(timer) }
  }, [page, search, selectedStatus, refreshKey])

  const fetchApplications = () => setRefreshKey(value => value + 1)

  const stats = useMemo(() => {
    return {
      total: pagination.total || applications.length,
      shortlisted: statusStats.shortlisted ?? applications.filter(app => app.status === 'shortlisted').length,
      rejected: statusStats.rejected ?? applications.filter(app => app.status === 'rejected').length,
      inProgress: (statusStats.applied ?? applications.filter(app => app.status === 'applied').length) + (statusStats.reviewing ?? applications.filter(app => app.status === 'reviewing').length)
    }
  }, [applications, pagination.total, statusStats])

  const filteredApplications = useMemo(() => {
    return applications.filter(application => {
      const job = application.job

      const searchText = search.toLowerCase()

      const matchesSearch =
        (job?.title || '').toLowerCase().includes(searchText) ||
        (job?.companyName || '').toLowerCase().includes(searchText)

      const matchesStatus =
        selectedStatus === 'all' ||
        application.status === selectedStatus

      return matchesSearch && matchesStatus
    })
  }, [applications, search, selectedStatus])

  return (
    <DashboardLayout role="candidate">
      <div className="space-y-7">

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-blue-600 font-semibold mb-2">
              CANDIDATE PORTAL
            </p>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              My Applications
            </h1>

            <p className="text-slate-500 mt-2">
              Track your applications and stay updated on your career journey.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchApplications}
              disabled={loading}
              className="flex items-center gap-2 border border-slate-200 bg-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? 'animate-spin' : ''}
              />
              Refresh
            </button>

            <Link
              to="/candidate/jobs"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium"
            >
              Find Jobs
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Applications"
            value={stats.total}
            icon={Briefcase}
            color="bg-blue-50 text-blue-600"
          />

          <StatCard
            label="In Progress"
            value={stats.inProgress}
            icon={Clock}
            color="bg-amber-50 text-amber-600"
          />

          <StatCard
            label="Shortlisted"
            value={stats.shortlisted}
            icon={CheckCircle2}
            color="bg-green-50 text-green-600"
          />

          <StatCard
            label="Not Selected"
            value={stats.rejected}
            icon={XCircle}
            color="bg-red-50 text-red-600"
          />
        </div>

        {/* Search and Filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                placeholder="Search by job title or company..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>

            <div className="relative md:w-56">
              <SlidersHorizontal
                size={16}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />

              <select
                value={selectedStatus}
                onChange={(e) => { setSelectedStatus(e.target.value); setPage(1) }}
                className="w-full appearance-none pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white outline-none focus:ring-2 focus:ring-blue-100"
              >
                <option value="all">All Applications</option>
                <option value="applied">Applied</option>
                <option value="reviewing">Under Review</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
                <option value="selected">Selected</option>
                <option value="hired">Hired</option>
              </select>
            </div>
          </div>

      <p className="text-xs text-slate-400 mt-3">
            Showing {filteredApplications.length} of {pagination.total} applications
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-red-700">{error}</p>

            <button
              onClick={fetchApplications}
              className="text-sm font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <RefreshCw className="mx-auto text-blue-600 animate-spin" size={30} />
            <p className="text-slate-500 mt-4">
              Loading your applications...
            </p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && applications.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <Briefcase size={45} className="mx-auto text-slate-300" />

            <h2 className="font-bold text-xl mt-4 text-slate-900">
              No applications yet
            </h2>

            <p className="text-slate-500 mt-2 max-w-md mx-auto">
              Your job applications will appear here once you apply for a position.
            </p>

            <Link
              to="/candidate/jobs"
              className="inline-flex items-center gap-2 mt-6 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
            >
              Explore Jobs
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {/* No search results */}
        {!loading && !error &&
          applications.length > 0 &&
          filteredApplications.length === 0 && (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
              <Search size={35} className="mx-auto text-slate-300" />

              <h3 className="font-bold text-lg mt-3">
                No matching applications
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Try changing your search or status filter.
              </p>

              <button
                onClick={() => {
                  setSearch('')
                  setSelectedStatus('all')
                  setPage(1)
                }}
                className="text-blue-600 font-semibold text-sm mt-4"
              >
                Clear filters
              </button>
            </div>
          )}

        {/* Application Cards */}
        {!loading && !error && filteredApplications.length > 0 && (
          <div className="space-y-5">
            {filteredApplications.map(application => {
              const job = application.job
              const status = application.status

              return (
                <div
                  key={application._id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 hover:border-blue-200 transition-colors"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">

                    <div className="flex gap-4">
                      <div className="w-12 h-12 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Briefcase size={23} />
                      </div>

                      <div>
                        <h2 className="text-lg font-bold text-slate-900">
                          {job?.title || 'Job no longer available'}
                        </h2>

                        <p className="text-slate-500 mt-1">
                          {job?.companyName || 'Company unavailable'}
                        </p>

                        <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-500 mt-3">
                          <span className="flex items-center gap-1.5">
                            <MapPin size={15} />
                            {job?.location || 'Location unavailable'}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <Briefcase size={15} />
                            {job?.employmentType || 'Not specified'}
                          </span>

                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={15} />
                            Applied {formatDate(application.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <span
                      className={`inline-flex self-start px-3 py-2 rounded-full border text-xs font-semibold capitalize ${
                        statusStyles[status] ||
                        'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {getStatusLabel(status)}
                    </span>
                  </div>

                  <ApplicationTimeline status={status} />

                  {application.coverLetter && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                        <FileText size={16} />
                        Your cover letter
                      </div>

                      <p className="text-sm text-slate-500 leading-6">
                        {application.coverLetter}
                      </p>
                    </div>
                  )}

                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      Application ID: {application._id}
                    </p>

                    <Link
                      to="/candidate/interviews"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                    >
                      <Video size={16} />
                      My Interviews
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
        {!loading && pagination.pages > 1 && <nav aria-label="Application pages" className="flex items-center justify-between gap-3"><p className="text-sm text-slate-500">Page {page} of {pagination.pages}</p><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage(value => value - 1)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Previous</button><button type="button" disabled={page >= pagination.pages} onClick={() => setPage(value => value + 1)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Next</button></div></nav>}
      </div>
    </DashboardLayout>
  )
}
