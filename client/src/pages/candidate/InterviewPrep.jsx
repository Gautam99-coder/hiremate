import { useEffect, useState } from 'react'
import {
  BookmarkCheck,
  CheckCircle2,
  Clock,
  RefreshCw,
  Sparkles,
  Trash2,
  XCircle
} from 'lucide-react'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

export default function InterviewPrep() {
  const [topic, setTopic] = useState('')
  const [activeSession, setActiveSession] = useState(null)
  const [savedSessions, setSavedSessions] = useState([])
  const [answers, setAnswers] = useState([])
  const [generating, setGenerating] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loadingSaved, setLoadingSaved] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const loadSaved = async () => {
      try {
        const { data } = await api.get('/interview-prep/mine')
        setSavedSessions(data.sessions || [])
      } catch {
        setSavedSessions([])
      } finally {
        setLoadingSaved(false)
      }
    }
    loadSaved()
  }, [])

  const handleGenerate = async (event) => {
    event?.preventDefault()
    if (topic.trim().length > 80) {
      setError('Topic must be 80 characters or fewer.')
      return
    }
    setGenerating(true)
    setError('')
    setNotice('')

    try {
      const { data } = await api.post('/interview-prep/generate', {
        topic: topic.trim()
      })
      setActiveSession(data.session)
      setAnswers(new Array(data.session.questions.length).fill(-1))
      setNotice('Quiz generated from your resume profile! Unsaved sessions auto-delete in 24h.')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate practice quiz.')
    } finally {
      setGenerating(false)
    }
  }

  const handleSelectOption = (qIndex, optionIndex) => {
    if (activeSession?.score !== null && activeSession?.score !== undefined) return
    setAnswers((prev) => {
      const next = [...prev]
      next[qIndex] = optionIndex
      return next
    })
  }

  const handleSubmit = async () => {
    if (!activeSession) return
    if (answers.some((a) => a < 0)) {
      setError('Please answer all questions before submitting.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const { data } = await api.post(`/interview-prep/${activeSession._id}/submit`, { answers })
      setActiveSession(data.session)
      setNotice(`You scored ${data.session.score}% (${data.correct}/${data.total}). Save this session if you want to keep it!`)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSave = async () => {
    if (!activeSession || activeSession.saved) return
    setSaving(true)
    setError('')
    try {
      const { data } = await api.patch(`/interview-prep/${activeSession._id}/save`)
      setActiveSession(data.session)
      setSavedSessions((prev) => [data.session, ...prev.filter((s) => s._id !== data.session._id)])
      setNotice('Saved permanently to your practice library.')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save session.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    setError('')
    try {
      await api.delete(`/interview-prep/${id}`)
      if (activeSession?._id === id) {
        setActiveSession(null)
        setAnswers([])
      }
      setSavedSessions((prev) => prev.filter((s) => s._id !== id))
      setNotice('Session deleted to keep your storage clean.')
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete session.')
    }
  }

  const openSaved = (session) => {
    setActiveSession(session)
    setAnswers(
      session.userAnswers?.length
        ? session.userAnswers
        : new Array(session.questions.length).fill(-1)
    )
    setError('')
    setNotice('')
  }

  const isGraded = activeSession?.score !== null && activeSession?.score !== undefined

  return (
    <DashboardLayout role="candidate">
      <div className="space-y-7 text-[#232625]">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-hand text-2xl text-[#E58C86]">practice at your own pace</span>
            <h1 className="text-3xl font-semibold tracking-tight text-[#232625]">
              Interview Prep & Quiz
            </h1>
            <p className="mt-1 text-sm text-[#646A67]">
              Generate a tailored quiz from your resume, review sample answers, and save only what you want to keep.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#E8EFE8] px-3.5 py-1.5 text-xs font-medium text-[#4A6352]">
            <Clock size={14} /> Unsaved quizzes auto-delete in 24h
          </span>
        </header>

        <section className="rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs">
          <form onSubmit={handleGenerate} className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label htmlFor="prep-topic" className="sr-only">Target role or topic</label>
            <input
              id="prep-topic"
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              maxLength={80}
              placeholder="Optional target role (e.g. Full-Stack Developer) — or leave blank to use your resume"
              className="flex-1 rounded-full border border-[#EAE6DD] bg-[#FDFCF8] px-5 py-3 text-sm text-[#232625] outline-none focus:ring-2 focus:ring-[#FFB7B2]"
            />
            <button
              type="submit"
              disabled={generating}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#232625] px-6 py-3 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D] disabled:opacity-50"
            >
              {generating ? <RefreshCw size={16} className="animate-spin" /> : <Sparkles size={16} />}
              <span>{generating ? 'Generating…' : 'Generate Resume Quiz'}</span>
            </button>
          </form>

          {notice && <p className="mt-3 text-sm font-medium text-[#4A6352]">{notice}</p>}
          {error && <p className="mt-3 text-sm font-medium text-[#B84A44]">{error}</p>}
        </section>

        {activeSession && (
          <section className="space-y-5 rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE3] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#EFEDF4] px-3 py-1 text-xs font-medium text-[#5B5372]">
                    {activeSession.topic}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      activeSession.saved
                        ? 'bg-[#E8EFE8] text-[#4A6352]'
                        : 'bg-[#FFB7B2]/35 text-[#232625]'
                    }`}
                  >
                    {activeSession.saved ? 'Saved permanently' : 'Temporary (auto-deletes in 24h)'}
                  </span>
                </div>
                {activeSession.skillsUsed?.length > 0 && (
                  <p className="mt-2 text-xs text-[#646A67]">
                    Based on your skills: {activeSession.skillsUsed.join(', ')}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!activeSession.saved && (
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EFE8] px-4 py-2 text-xs font-semibold text-[#4A6352] transition hover:bg-[#dce7dc]"
                  >
                    <BookmarkCheck size={15} />
                    <span>{saving ? 'Saving…' : 'Save Session'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(activeSession._id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE6DD] bg-[#FDFCF8] px-4 py-2 text-xs font-medium text-[#B84A44] transition hover:bg-[#FFB7B2]/25"
                >
                  <Trash2 size={14} />
                  <span>{activeSession.saved ? 'Delete' : 'Discard'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {activeSession.questions.map((item, qIndex) => {
                const chosen = answers[qIndex]
                return (
                  <article key={qIndex} className="rounded-2xl border border-[#EAE6DD] bg-[#FDFCF8] p-5">
                    <p className="text-sm font-semibold text-[#232625]">
                      {qIndex + 1}. {item.question}
                    </p>
                    <div className="mt-3 grid gap-2">
                      {item.options.map((opt, oIndex) => {
                        const isSelected = chosen === oIndex
                        const isCorrect = item.correctIndex === oIndex
                        let style = 'border-[#EAE6DD] bg-white text-[#4A4F4C] hover:bg-[#EFEDF4]/50'
                        if (isGraded) {
                          if (isCorrect) style = 'border-[#4A6352] bg-[#E8EFE8] text-[#232625] font-medium'
                          else if (isSelected && !isCorrect) style = 'border-[#E58C86] bg-[#FFB7B2]/30 text-[#232625]'
                        } else if (isSelected) {
                          style = 'border-[#232625] bg-[#EFEDF4] text-[#232625] font-medium'
                        }

                        return (
                          <button
                            key={oIndex}
                            type="button"
                            onClick={() => handleSelectOption(qIndex, oIndex)}
                            disabled={isGraded}
                            className={`flex items-center justify-between rounded-xl border px-4 py-2.5 text-left text-sm transition ${style}`}
                          >
                            <span>{opt}</span>
                            {isGraded && isCorrect && <CheckCircle2 size={16} className="shrink-0 text-[#4A6352]" />}
                            {isGraded && isSelected && !isCorrect && <XCircle size={16} className="shrink-0 text-[#B84A44]" />}
                          </button>
                        )
                      })}
                    </div>

                    {isGraded && (
                      <div className="mt-4 space-y-2 rounded-xl bg-white p-4 border border-[#EAE6DD]">
                        {item.explanation && (
                          <p className="text-xs text-[#646A67]">
                            <strong className="text-[#232625]">Why:</strong> {item.explanation}
                          </p>
                        )}
                        <p className="text-xs leading-relaxed text-[#4A4F4C]">
                          <strong className="text-[#4A6352]">Sample spoken answer:</strong> {item.sampleAnswer}
                        </p>
                      </div>
                    )}
                  </article>
                )
              })}
            </div>

            {!isGraded && (
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="rounded-full bg-[#232625] px-7 py-3 text-sm font-medium text-[#FDFCF8] transition hover:bg-[#3A3F3D] disabled:opacity-50"
                >
                  {submitting ? 'Grading…' : 'Submit Quiz & View Sample Answers'}
                </button>
              </div>
            )}
          </section>
        )}

        <section className="rounded-3xl border border-[#EAE6DD] bg-white p-6 shadow-xs">
          <h2 className="text-lg font-semibold text-[#232625]">Saved Practice Sessions</h2>
          <p className="mt-1 text-xs text-[#646A67]">
            Only sessions you explicitly save are stored permanently.
          </p>

          {loadingSaved ? (
            <p className="mt-4 text-sm text-[#646A67]">Loading saved sessions…</p>
          ) : savedSessions.length === 0 ? (
            <p className="mt-4 text-sm text-[#646A67]">
              No saved sessions yet. Generate a quiz above and click “Save Session” to keep it here.
            </p>
          ) : (
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {savedSessions.map((session) => (
                <div
                  key={session._id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#EAE6DD] bg-[#FDFCF8] p-4"
                >
                  <button
                    type="button"
                    onClick={() => openSaved(session)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-sm font-semibold text-[#232625]">{session.topic}</p>
                    <p className="mt-0.5 text-xs text-[#646A67]">
                      {session.score !== null && session.score !== undefined
                        ? `Score: ${session.score}%`
                        : 'Not graded yet'}{' '}
                      · {new Date(session.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(session._id)}
                    aria-label={`Delete ${session.topic}`}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[#646A67] hover:bg-[#FFB7B2]/30 hover:text-[#B84A44]"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  )
}
