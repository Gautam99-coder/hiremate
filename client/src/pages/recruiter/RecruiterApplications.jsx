
import { useEffect, useState } from 'react'
import {
  Users,
  MapPin,
  Briefcase,
  ExternalLink,
  Sparkles,
  Brain,
  Lightbulb,
  Award,
  RefreshCw
} from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

const statuses = [
  'applied',
  'reviewing',
  'shortlisted',
  'rejected',
  'hired'
]

function ScoreCard({ label, score, description }) {
  if (score === undefined || score === null) return null

  const color =
    score >= 75
      ? 'text-green-600'
      : score >= 50
        ? 'text-yellow-600'
        : 'text-red-600'

  return (
    <div className="bg-slate-50 rounded-xl p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`text-3xl font-bold mt-2 ${color}`}>
        {score}%
      </p>
      <p className="text-xs text-slate-500 mt-1">{description}</p>
    </div>
  )
}

function SkillList({ title, skills, type }) {
  const styles = {
    success: 'bg-green-50 text-green-700 border-green-200',
    warning: 'bg-orange-50 text-orange-700 border-orange-200',
    neutral: 'bg-slate-100 text-slate-700 border-slate-200'
  }

  return (
    <div>
      <h4 className="text-sm font-semibold text-slate-700 mb-2">
        {title}
      </h4>

      {skills?.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {skills.map((skill, index) => (
            <span
              key={index}
              className={`text-xs px-3 py-2 rounded-lg border ${styles[type]}`}
            >
              {skill}
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-slate-400">No data available</p>
      )}
    </div>
  )
}

export default function RecruiterApplications() {
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [expandedId, setExpandedId] = useState(null)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [refreshKey, setRefreshKey] = useState(0)
  const [resumeLinkByApplication, setResumeLinkByApplication] = useState({})
  const [loadingResumeId, setLoadingResumeId] = useState(null)

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(async () => {
      setLoading(true); setError('')
      try {
        const { data } = await api.get('/applications/recruiter', { params: { page, limit: 20, ...(filter !== 'all' ? { status: filter } : {}) } })
        if (active) {
          setApplications(data.applications || [])
          setPagination({ page, pages: data.pagination?.pages || 1, total: data.total ?? data.applications?.length ?? 0 })
        }
      } catch (err) { if (active) setError(err.response?.data?.message || 'Unable to load applicants') }
      finally { if (active) setLoading(false) }
    }, 0)
    return () => { active = false; window.clearTimeout(timer) }
  }, [filter, page, refreshKey])

  const fetchApplications = () => setRefreshKey(value => value + 1)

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
      setRefreshKey(value => value + 1)
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update application'
      )
    } finally {
      setUpdatingId(null)
    }
  }

  const openAttachedResume = async applicationId => {
    setLoadingResumeId(applicationId)
    setError('')
    try {
      const { data } = await api.get(`/applications/${applicationId}/resume`)
      setResumeLinkByApplication(current => ({ ...current, [applicationId]: { url: data.url, expiresAt: data.expiresAt } }))
    } catch (err) { setError(err.response?.data?.message || 'Unable to open the attached resume') }
    finally { setLoadingResumeId(null) }
  }

  const filteredApplications = applications

  return (
    <DashboardLayout role="recruiter">
      {/* HEADER */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Manage Applicants
          </h1>
          <p className="text-slate-500 mt-1">
            Review candidates and explore AI-powered candidate insights.
          </p>
        </div>

        <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-xl flex items-center gap-2">
          <Users size={20} />
          <strong>{pagination.total} Applicants</strong>
        </div>
      </div>

      {/* FILTERS */}
      <div className="flex flex-wrap gap-3 mb-6">
        <select
          value={filter}
          onChange={(e) => { setFilter(e.target.value); setPage(1) }}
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
          onClick={fetchApplications}
          className="border border-slate-300 rounded-xl px-4 py-3 hover:bg-slate-50 flex items-center gap-2"
        >
          <RefreshCw size={16} />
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

      {/* APPLICATION CARDS */}
      <div className="space-y-5">
        {!loading && filteredApplications.map((application) => {
          const insights = application.aiInsights || {}
          const resume = insights.resumeAnalysis
          const match = insights.jobMatch
          const expanded = expandedId === application._id

          return (
            <div
              key={application._id}
              className="bg-white border border-slate-200 rounded-2xl p-5"
            >
              {/* CANDIDATE DETAILS */}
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

                {/* STATUS */}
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
                      View Application Resume <ExternalLink size={15} />
                    </a>
                  )}
                  {application.resume && <div className="flex flex-col gap-2">
                    {resumeLinkByApplication[application._id] && <a href={resumeLinkByApplication[application._id].url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 text-blue-700 text-sm hover:underline">Open protected resume <ExternalLink size={15}/></a>}
                    <button type="button" disabled={loadingResumeId === application._id} onClick={() => openAttachedResume(application._id)} className="flex items-center justify-center gap-2 text-blue-700 text-sm hover:underline disabled:opacity-50">{loadingResumeId === application._id ? 'Preparing secure access…' : resumeLinkByApplication[application._id] ? 'Refresh secure access' : 'Open attached resume'} <ExternalLink size={15}/></button>
                    <span className="text-center text-xs text-slate-400">Secure access links expire after five minutes.</span>
                  </div>}
                </div>
              </div>

              {/* AI SCORE SUMMARY */}
              <div className="border-t border-slate-100 mt-5 pt-5">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles size={19} className="text-purple-600" />
                  <h3 className="font-bold text-slate-900">
                    AI Candidate Insights
                  </h3>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <ScoreCard
                    label="Resume Score"
                    score={resume?.overallScore}
                    description="Overall resume quality"
                  />

                  <ScoreCard
                    label="Job Match Score"
                    score={match?.matchScore}
                    description="Compatibility with this job"
                  />
                </div>

                {!resume && !match && (
                  <div className="mt-4 bg-slate-50 rounded-xl p-4">
                    <p className="text-sm text-slate-500">
                      AI insights are not available yet. The candidate needs
                      to upload and analyze a resume and generate a match
                      for this job.
                    </p>
                  </div>
                )}

                {/* EXPAND DETAILS */}
                {(resume || match) && (
                  <button
                    onClick={() =>
                      setExpandedId(expanded ? null : application._id)
                    }
                    className="mt-4 text-sm font-semibold text-purple-700 hover:text-purple-900"
                  >
                    {expanded ? 'Hide AI Insights ↑' : 'View Full AI Insights ↓'}
                  </button>
                )}
              </div>

              {/* EXPANDED AI INSIGHTS */}
              {expanded && (
                <div className="border-t border-slate-100 mt-5 pt-5 space-y-6">

                  {resume && (
                    <div className="space-y-4">
                      <h3 className="font-bold flex items-center gap-2">
                        <Award size={18} className="text-purple-600" />
                        Resume Analysis
                      </h3>

                      <p className="text-sm text-slate-600 leading-7">
                        {resume.summary || 'No summary available.'}
                      </p>

                      <SkillList
                        title="Technical Skills"
                        skills={resume.skills?.technical}
                        type="neutral"
                      />

                      <SkillList
                        title="Soft Skills"
                        skills={resume.skills?.soft}
                        type="neutral"
                      />

                      {resume.experienceSummary && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-700">
                            Experience Summary
                          </h4>
                          <p className="text-sm text-slate-600 mt-2">
                            {resume.experienceSummary}
                          </p>
                        </div>
                      )}

                      <SkillList
                        title="Resume Strengths"
                        skills={resume.strengths}
                        type="success"
                      />

                      <SkillList
                        title="Areas to Improve"
                        skills={resume.improvements}
                        type="warning"
                      />

                      <SkillList
                        title="Recommended Roles"
                        skills={resume.recommendedRoles}
                        type="neutral"
                      />
                    </div>
                  )}

                  {match && (
                    <div className="space-y-4 border-t border-slate-100 pt-5">
                      <h3 className="font-bold flex items-center gap-2">
                        <Brain size={18} className="text-purple-600" />
                        Job Match Analysis
                      </h3>

                      <p className="text-sm text-slate-600 leading-7">
                        {match.explanation || 'No explanation available.'}
                      </p>

                      <SkillList
                        title="Matched Skills"
                        skills={match.matchedSkills}
                        type="success"
                      />

                      <SkillList
                        title="Missing Skills"
                        skills={match.missingSkills}
                        type="warning"
                      />

                      {match.relevantExperience && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-700">
                            Relevant Experience
                          </h4>
                          <p className="text-sm text-slate-600 mt-2">
                            {match.relevantExperience}
                          </p>
                        </div>
                      )}

                      <div>
                        <h4 className="font-semibold flex items-center gap-2 text-sm text-slate-700 mb-2">
                          <Lightbulb size={17} className="text-yellow-500" />
                          AI Recommendations
                        </h4>

                        {match.recommendations?.length > 0 ? (
                          <ul className="space-y-2">
                            {match.recommendations.map((item, index) => (
                              <li
                                key={index}
                                className="text-sm text-slate-600 flex gap-2"
                              >
                                <span className="text-purple-600">•</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No recommendations available.
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <p className="text-xs text-slate-400">
                    AI insights are decision-support estimates. Review the
                    candidate's actual application and qualifications before
                    making hiring decisions.
                  </p>
                </div>
              )}

              {/* COVER LETTER */}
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
          )
        })}
      </div>
      {!loading && pagination.pages > 1 && <nav aria-label="Applicant pages" className="mt-6 flex items-center justify-between gap-3"><p className="text-sm text-slate-500">Page {page} of {pagination.pages}</p><div className="flex gap-2"><button type="button" disabled={page <= 1} onClick={() => setPage(value => value - 1)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Previous</button><button type="button" disabled={page >= pagination.pages} onClick={() => setPage(value => value + 1)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:opacity-40">Next</button></div></nav>}
    </DashboardLayout>
  )
}
