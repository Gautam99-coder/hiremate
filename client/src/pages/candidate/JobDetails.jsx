
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  MapPin,
  Briefcase,
  Building2,
  Send,
  Sparkles,
  Brain,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Lightbulb
} from 'lucide-react'

import DashboardLayout from '../../components/layout/DashboardLayout'
import api from '../../services/api'

export default function JobDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [job, setJob] = useState(null)
  const [resumeUrl, setResumeUrl] = useState('')
  const [resumeId, setResumeId] = useState('')
  const [resumes, setResumes] = useState([])
  const [coverLetter, setCoverLetter] = useState('')
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // AI matching state
  const [match, setMatch] = useState(null)
  const [matchLoading, setMatchLoading] = useState(false)
  const [matchError, setMatchError] = useState('')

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

  useEffect(() => {
    api.get('/resumes/mine')
      .then(({ data }) => setResumes(data.resumes || []))
      .catch(() => setResumes([]))
  }, [id])

  // Load previously generated AI match
  useEffect(() => {
    const fetchExistingMatch = async () => {
      setMatch(null)
      setMatchError('')

      try {
        const { data } = await api.get(`/job-matches/${id}`)
        setMatch(data.match)
      } catch (err) {
        // A 404 simply means no match has been generated yet.
        if (err.response?.status !== 404) {
          setMatchError(
            err.response?.data?.message || 'Unable to load saved match'
          )
        }
      }
    }

    if (id) fetchExistingMatch()
  }, [id])

  const handleGenerateMatch = async () => {
    setMatchLoading(true)
    setMatchError('')

    try {
      const { data } = await api.post(`/job-matches/${id}/match`)
      setMatch(data.match)
    } catch (err) {
      setMatchError(
        err.response?.data?.message || 'Unable to generate AI job match'
      )
    } finally {
      setMatchLoading(false)
    }
  }

  const handleApply = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')
    setApplying(true)

    try {
      await api.post('/applications', {
        jobId: id,
        resumeId: resumeId || undefined,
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

  const getScoreColor = (score) => {
    if (score >= 75) return 'text-green-600'
    if (score >= 50) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getScoreLabel = (score) => {
    if (score >= 75) return 'Strong Match'
    if (score >= 50) return 'Moderate Match'
    return 'Low Match'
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

        {/* LEFT COLUMN */}
        <div className="lg:col-span-2 space-y-6">

          {/* JOB DETAILS */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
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

          {/* AI JOB MATCH */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <div className="bg-purple-100 text-purple-700 p-2 rounded-xl">
                    <Sparkles size={20} />
                  </div>

                  <h2 className="text-xl font-bold text-slate-900">
                    AI Job Match
                  </h2>
                </div>

                <p className="text-sm text-slate-500 mt-2">
                  Compare your uploaded resume with this job using AI.
                </p>
              </div>

              <button
                onClick={handleGenerateMatch}
                disabled={matchLoading}
                className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white px-4 py-3 rounded-xl font-semibold text-sm"
              >
                {matchLoading ? (
                  <RefreshCw size={17} className="animate-spin" />
                ) : (
                  <Brain size={17} />
                )}

                {matchLoading
                  ? 'Analyzing...'
                  : match
                    ? 'Recalculate Match'
                    : 'Generate AI Match'}
              </button>
            </div>

            {matchError && (
              <div className="mt-5 bg-red-50 text-red-700 border border-red-200 rounded-xl p-4 text-sm">
                {matchError}
              </div>
            )}

            {matchLoading && (
              <div className="mt-6 bg-purple-50 rounded-xl p-6 text-center">
                <Sparkles
                  size={28}
                  className="mx-auto text-purple-600 animate-pulse"
                />
                <p className="font-semibold text-purple-800 mt-3">
                  AI is analyzing your resume...
                </p>
                <p className="text-sm text-purple-600 mt-1">
                  Comparing your skills and experience with job requirements.
                </p>
              </div>
            )}

            {!match && !matchLoading && !matchError && (
              <div className="mt-6 bg-slate-50 rounded-xl p-6 text-center">
                <Brain size={32} className="mx-auto text-slate-400" />
                <p className="font-semibold text-slate-700 mt-3">
                  Discover your job compatibility
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Generate an AI match to see your compatibility score,
                  matched skills and areas to improve.
                </p>
              </div>
            )}

            {match && !matchLoading && (
              <div className="mt-6 space-y-6">

                {/* SCORE */}
                <div className="bg-slate-50 rounded-xl p-5 flex flex-col sm:flex-row items-center gap-5">
                  <div className="relative w-28 h-28 flex items-center justify-center rounded-full border-8 border-purple-100">
                    <div className="text-center">
                      <p className={`text-3xl font-bold ${getScoreColor(match.matchScore)}`}>
                        {match.matchScore}%
                      </p>
                      <p className="text-xs text-slate-500">Match</p>
                    </div>
                  </div>

                  <div className="text-center sm:text-left">
                    <h3 className={`text-xl font-bold ${getScoreColor(match.matchScore)}`}>
                      {getScoreLabel(match.matchScore)}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2">
                      {match.explanation}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">
                      AI-generated estimate, not a hiring decision.
                    </p>
                  </div>
                </div>

                {/* MATCHED SKILLS */}
                <div>
                  <h3 className="font-bold flex items-center gap-2 text-slate-800">
                    <CheckCircle2 size={18} className="text-green-600" />
                    Matched Skills
                  </h3>

                  {match.matchedSkills?.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {match.matchedSkills.map((skill, index) => (
                        <span
                          key={index}
                          className="bg-green-50 text-green-700 border border-green-200 px-3 py-2 rounded-lg text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 mt-2">
                      No matching skills identified.
                    </p>
                  )}
                </div>

                {/* MISSING SKILLS */}
                <div>
                  <h3 className="font-bold flex items-center gap-2 text-slate-800">
                    <AlertCircle size={18} className="text-orange-500" />
                    Skills to Improve
                  </h3>

                  {match.missingSkills?.length > 0 ? (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {match.missingSkills.map((skill, index) => (
                        <span
                          key={index}
                          className="bg-orange-50 text-orange-700 border border-orange-200 px-3 py-2 rounded-lg text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 mt-2">
                      No major missing skills identified.
                    </p>
                  )}
                </div>

                {/* EXPERIENCE */}
                {match.relevantExperience && (
                  <div>
                    <h3 className="font-bold text-slate-800">
                      Relevant Experience
                    </h3>
                    <p className="text-sm text-slate-600 leading-7 mt-2">
                      {match.relevantExperience}
                    </p>
                  </div>
                )}

                {/* RECOMMENDATIONS */}
                {match.recommendations?.length > 0 && (
                  <div>
                    <h3 className="font-bold flex items-center gap-2 text-slate-800">
                      <Lightbulb size={18} className="text-yellow-500" />
                      AI Recommendations
                    </h3>

                    <ul className="mt-3 space-y-2">
                      {match.recommendations.map((item, index) => (
                        <li
                          key={index}
                          className="flex gap-2 text-sm text-slate-600"
                        >
                          <span className="text-purple-600">•</span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN - APPLY FORM */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 h-fit">
          <h2 className="text-xl font-bold">Apply for this job</h2>
          <p className="text-sm text-slate-500 mt-2">
            Submit your application to the recruiter.
          </p>

          <form onSubmit={handleApply} className="mt-6 space-y-4">
            <div>
              <label htmlFor="saved-resume" className="block text-sm font-medium mb-2">Attach an uploaded resume (optional)</label>
              <select id="saved-resume" value={resumeId} onChange={event => setResumeId(event.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500">
                <option value="">No uploaded resume selected</option>
                {resumes.map(resume => <option key={resume.resumeId} value={resume.resumeId}>{resume.originalName} · {new Date(resume.createdAt).toLocaleDateString()}</option>)}
              </select>
              <p className="mt-1 text-xs text-slate-500"><Link to="/candidate/resume-analysis" className="font-medium text-blue-700">Upload and analyze a resume</Link>; recruiters receive temporary access only when you attach it.</p>

              <label htmlFor="resume-link" className="mt-4 block text-sm font-medium mb-2">External resume URL (optional)</label>

              <input
                id="resume-link"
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
