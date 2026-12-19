
import { useEffect, useState } from 'react'
import {
  Sparkles,
  Brain,
  BriefcaseBusiness,
  Loader2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  ClipboardList,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'

import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

export default function InterviewStudio() {
  const [jobs, setJobs] = useState([])
  const [selectedJob, setSelectedJob] = useState('')
  const [technicalCount, setTechnicalCount] = useState(5)
  const [behavioralCount, setBehavioralCount] = useState(3)
  const [difficulty, setDifficulty] = useState('Medium')

  const [interviewKit, setInterviewKit] = useState(null)
  const [expandedQuestions, setExpandedQuestions] = useState([])

  const [jobsLoading, setJobsLoading] = useState(true)
  const [savedLoading, setSavedLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  // Load recruiter jobs
  useEffect(() => {
    const loadJobs = async () => {
      try {
        const response = await api.get('/jobs/mine')
        const recruiterJobs = response.data.jobs || []

        setJobs(recruiterJobs)

        if (recruiterJobs.length > 0) {
          setSavedLoading(true)
          setSelectedJob(recruiterJobs[0]._id)
        }
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load your jobs'
        )
      } finally {
        setJobsLoading(false)
      }
    }

    loadJobs()
  }, [])

  // Load saved interview kit whenever selected job changes
  useEffect(() => {
    if (!selectedJob) return

    let active = true

    const loadInterviewKit = async () => {
      try {
        const response = await api.get(`/interviews/${selectedJob}`)

        if (active) {
          setInterviewKit(response.data.interviewKit)
        }
      } catch (err) {
        if (active) {
          setInterviewKit(null)

          if (err.response?.status !== 404) {
            setError(
              err.response?.data?.message ||
              'Unable to load saved interview questions'
            )
          }
        }
      } finally {
        if (active) setSavedLoading(false)
      }
    }

    loadInterviewKit()

    return () => {
      active = false
    }
  }, [selectedJob])

  // Generate interview questions
  const handleGenerate = async () => {
    if (!selectedJob) {
      setError('Please select a job first')
      return
    }

    if (technicalCount + behavioralCount < 1 ||
        technicalCount + behavioralCount > 15) {
      setError('Generate between 1 and 15 questions')
      return
    }

    setGenerating(true)
    setError('')
    setMessage('')
    setExpandedQuestions([])

    try {
      const response = await api.post(
        `/interviews/${selectedJob}/generate`,
        {
          technicalCount: Number(technicalCount),
          behavioralCount: Number(behavioralCount),
          difficulty
        }
      )

      setInterviewKit(response.data.interviewKit)
      setMessage('Your interview questions have been generated and saved.')
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to generate interview questions'
      )
    } finally {
      setGenerating(false)
    }
  }

  const toggleQuestion = (questionId) => {
    setExpandedQuestions(prev =>
      prev.includes(questionId)
        ? prev.filter(id => id !== questionId)
        : [...prev, questionId]
    )
  }

  const questions = interviewKit?.questions || []

  const technicalQuestions = questions.filter(
    q => q.category === 'Technical'
  )

  const behavioralQuestions = questions.filter(
    q => q.category === 'Behavioral'
  )

  const selectedJobDetails = jobs.find(
    job => job._id === selectedJob
  )

  const renderQuestion = (question, index) => {
    const expanded = expandedQuestions.includes(question._id)

    return (
      <div
        key={question._id || index}
        className="border border-slate-200 rounded-xl overflow-hidden bg-white"
      >
        <button
          type="button"
          onClick={() => toggleQuestion(question._id)}
          className="w-full text-left p-5 hover:bg-slate-50 transition"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <span className="w-8 h-8 shrink-0 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center text-sm font-bold">
                {index + 1}
              </span>

              <div>
                <p className="font-semibold text-slate-800">
                  {question.question}
                </p>

                <div className="flex flex-wrap gap-2 mt-3">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
                    {question.category}
                  </span>

                  <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                    {question.difficulty}
                  </span>
                </div>
              </div>
            </div>

            {expanded
              ? <ChevronUp size={20} className="text-slate-400 shrink-0" />
              : <ChevronDown size={20} className="text-slate-400 shrink-0" />
            }
          </div>
        </button>

        {expanded && (
          <div className="border-t border-slate-100 bg-slate-50/70 p-5 space-y-5">
            <div>
              <h4 className="text-sm font-bold text-slate-800 mb-2">
                Expected answer
              </h4>

              <p className="text-sm text-slate-600 leading-7 whitespace-pre-line">
                {question.expectedAnswer}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-800 mb-2">
                Evaluation criteria
              </h4>

              <ul className="space-y-2">
                {question.evaluationCriteria?.map((item, i) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <CheckCircle2
                      size={16}
                      className="text-green-600 shrink-0 mt-0.5"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <DashboardLayout role="recruiter">
      <div className="max-w-5xl mx-auto pb-12 space-y-8">

        {/* Header */}
        <div>
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-blue-100 text-blue-600">
              <Brain size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                AI Interview Studio
              </h1>

              <p className="text-slate-500 mt-1">
                Create structured interview questions for your jobs with AI.
              </p>
            </div>
          </div>
        </div>

        {/* Generator */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Sparkles className="text-blue-600" size={21} />
            <h2 className="font-bold text-lg text-slate-900">
              Interview Question Generator
            </h2>
          </div>

          {/* Job selector */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Select job
            </label>

            <select
              value={selectedJob}
              onChange={e => {
                setSavedLoading(Boolean(e.target.value))
                setInterviewKit(null)
                setError('')
                setMessage('')
                setExpandedQuestions([])
                setSelectedJob(e.target.value)
              }}
              disabled={jobsLoading || jobs.length === 0}
              className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
              {jobsLoading ? (
                <option>Loading jobs...</option>
              ) : jobs.length === 0 ? (
                <option value="">No jobs available</option>
              ) : (
                jobs.map(job => (
                  <option key={job._id} value={job._id}>
                    {job.title} — {job.companyName}
                  </option>
                ))
              )}
            </select>

            {selectedJobDetails && (
              <p className="text-xs text-slate-400 mt-2">
                {selectedJobDetails.location} · {selectedJobDetails.employmentType}
              </p>
            )}
          </div>

          {/* Question counts */}
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Technical questions
              </label>

              <input
                type="number"
                min="0"
                max="15"
                value={technicalCount}
                onChange={e => setTechnicalCount(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <p className="text-xs text-slate-400 mt-2">
                Questions based on job-related technical skills.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Behavioral questions
              </label>

              <input
                type="number"
                min="0"
                max="15"
                value={behavioralCount}
                onChange={e => setBehavioralCount(Number(e.target.value))}
                className="w-full border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              />

              <p className="text-xs text-slate-400 mt-2">
                Questions about teamwork and problem-solving.
              </p>
            </div>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-3">
              Difficulty level
            </label>

            <div className="grid grid-cols-3 gap-3">
              {['Easy', 'Medium', 'Hard'].map(level => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`py-3 rounded-xl border text-sm font-semibold transition ${
                    difficulty === level
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Total */}
          <div className="bg-slate-50 rounded-xl p-4 flex items-center justify-between">
            <span className="text-sm text-slate-600">
              Total questions
            </span>

            <span className="text-xl font-bold text-slate-900">
              {technicalCount + behavioralCount} / 15
            </span>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            disabled={
              generating ||
              jobsLoading ||
              !selectedJob ||
              technicalCount + behavioralCount < 1 ||
              technicalCount + behavioralCount > 15
            }
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3.5 rounded-xl font-semibold disabled:opacity-50 transition"
          >
            {generating ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Generating questions...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Generate Interview Questions
              </>
            )}
          </button>

          <p className="text-xs text-slate-400 text-center">
            Generating a new kit replaces the previously saved questions for this job.
          </p>
        </div>

        {/* Feedback */}
        {error && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 text-red-700">
            <AlertCircle size={19} className="shrink-0 mt-0.5" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {message && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 text-green-700">
            <CheckCircle2 size={19} />
            <p className="text-sm">{message}</p>
          </div>
        )}

        {/* Questions */}
        <div className="space-y-6">
          {savedLoading ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
              <Loader2 className="animate-spin text-blue-600 mx-auto mb-3" size={28} />
              <p className="text-slate-500 text-sm">
                Loading saved interview questions...
              </p>
            </div>
          ) : interviewKit && questions.length > 0 ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Generated Interview Kit
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    {questions.length} questions for {selectedJobDetails?.title || 'your job'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold"
                >
                  <RefreshCw size={16} />
                  Regenerate
                </button>
              </div>

              {/* Technical */}
              {technicalQuestions.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <BriefcaseBusiness className="text-blue-600" size={20} />
                    <h3 className="font-bold text-slate-900">
                      Technical Questions ({technicalQuestions.length})
                    </h3>
                  </div>

                  {technicalQuestions.map((question, index) =>
                    renderQuestion(question, index)
                  )}
                </section>
              )}

              {/* Behavioral */}
              {behavioralQuestions.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Brain className="text-purple-600" size={20} />
                    <h3 className="font-bold text-slate-900">
                      Behavioral Questions ({behavioralQuestions.length})
                    </h3>
                  </div>

                  {behavioralQuestions.map((question, index) =>
                    renderQuestion(question, index)
                  )}
                </section>
              )}
            </>
          ) : (
            !jobsLoading && jobs.length > 0 && !error && (
              <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
                <ClipboardList size={36} className="text-slate-300 mx-auto mb-4" />

                <h3 className="font-bold text-slate-800">
                  No interview questions yet
                </h3>

                <p className="text-sm text-slate-500 mt-2">
                  Select a job and generate your first AI interview kit.
                </p>
              </div>
            )
          )}

          {!jobsLoading && jobs.length === 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-800">
              You haven't created any jobs yet. Create a job posting first to generate interview questions.
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}
