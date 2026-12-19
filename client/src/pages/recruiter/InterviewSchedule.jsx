
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Clock,
  Video,
  MapPin,
  User,
  Loader2,
  Plus,
  X,
  CheckCircle2,
  AlertCircle,
  Star,
  RefreshCw
} from 'lucide-react'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

const formatDate = (date, timeZone = 'UTC') =>
  new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone
  })

const toLocalDateTime = date => {
  const d = new Date(date)
  const offset = d.getTimezoneOffset()
  return new Date(d.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16)
}
const minimumScheduleTime = toLocalDateTime(Date.now())

const InterviewSchedule = () => {
  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [showForm, setShowForm] = useState(false)

  const [form, setForm] = useState({
    applicationId: '',
    scheduledAt: '',
    durationMinutes: 30,
    mode: 'online',
    meetingLink: '',
    location: ''
  })

  const [rescheduleDates, setRescheduleDates] = useState({})
  const [feedbacks, setFeedbacks] = useState({})

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')
      const [applicationRes, interviewRes] = await Promise.all([
        api.get('/applications/recruiter'),
        api.get('/interview-schedules/recruiter')
      ])

      setApplications(applicationRes.data.applications || [])
      setInterviews(interviewRes.data.interviews || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load interview data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    Promise.all([
      api.get('/applications/recruiter'),
      api.get('/interview-schedules/recruiter')
    ])
      .then(([applicationRes, interviewRes]) => {
        setApplications(applicationRes.data.applications || [])
        setInterviews(interviewRes.data.interviews || [])
      })
      .catch(err => setError(err.response?.data?.message || 'Unable to load interview data'))
      .finally(() => setLoading(false))
  }, [])

  const shortlistedApplications = applications.filter(
    app => app.status === 'shortlisted'
  )

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSchedule = async e => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setMessage('')

      await api.post('/interview-schedules', {
        ...form,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        durationMinutes: Number(form.durationMinutes)
      })

      setMessage('Interview scheduled successfully!')
      setShowForm(false)

      setForm({
        applicationId: '',
        scheduledAt: '',
        durationMinutes: 30,
        mode: 'online',
        meetingLink: '',
        location: ''
      })

      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not schedule interview')
    } finally {
      setSaving(false)
    }
  }

  const updateInterview = async (id, payload) => {
    try {
      setError('')
      setMessage('')

      await api.patch(`/interview-schedules/${id}`, payload)

      setMessage('Interview updated successfully!')
      await loadData()
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update interview')
    }
  }

  const handleReschedule = async interview => {
    const date = rescheduleDates[interview._id]

    if (!date) {
      setError('Select a new interview date and time first')
      return
    }

    await updateInterview(interview._id, {
      scheduledAt: new Date(date).toISOString()
    })

    setRescheduleDates(prev => ({
      ...prev,
      [interview._id]: ''
    }))
  }

  const handleFeedback = async interview => {
    const feedback = feedbacks[interview._id]

    if (!feedback?.rating || !feedback?.feedback?.trim()) {
      setError('Please provide feedback and a rating')
      return
    }

    await updateInterview(interview._id, {
      status: 'completed',
      feedback: feedback.feedback,
      rating: Number(feedback.rating)
    })
  }

  const statusStyle = status => {
    if (status === 'scheduled') return 'bg-blue-100 text-blue-700'
    if (status === 'completed') return 'bg-green-100 text-green-700'
    return 'bg-red-100 text-red-700'
  }

  if (loading) {
    return (
      <DashboardLayout role="recruiter"><div className="flex justify-center py-20"><Loader2 className="animate-spin" size={32} /></div></DashboardLayout>
    )
  }

  return (
    <DashboardLayout role="recruiter">
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Interview Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Schedule and manage candidate interviews.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? 'Close Form' : 'Schedule Interview'}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {message && (
        <div className="flex items-center gap-2 rounded-xl bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {message}
        </div>
      )}

      {showForm && (
        <form
          onSubmit={handleSchedule}
          className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold">Schedule New Interview</h2>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Shortlisted Candidate
            </label>
            <select
              required
              name="applicationId"
              value={form.applicationId}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-300 p-3"
            >
              <option value="">Select candidate</option>
              {shortlistedApplications.map(app => (
                <option key={app._id} value={app._id}>
                  {app.candidate?.name} — {app.job?.title}
                </option>
              ))}
            </select>
            {shortlistedApplications.length === 0 && (
              <p className="mt-2 text-sm text-amber-600">
                No shortlisted applications available. Shortlist a candidate first.
              </p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Interview Date & Time
              </label>
              <input
                required
                type="datetime-local"
                min={minimumScheduleTime}
                name="scheduledAt"
                value={form.scheduledAt}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Duration
              </label>
              <select
                name="durationMinutes"
                value={form.durationMinutes}
                onChange={handleChange}
                className="w-full rounded-xl border border-gray-300 p-3"
              >
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
                <option value={90}>90 minutes</option>
                <option value={120}>120 minutes</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Interview Mode
            </label>
            <select
              name="mode"
              value={form.mode}
              onChange={handleChange}
              className="w-full rounded-xl border border-gray-300 p-3"
            >
              <option value="online">Online</option>
              <option value="in-person">In Person</option>
            </select>
          </div>

          {form.mode === 'online' ? (
            <div>
              <label className="mb-2 block text-sm font-medium">
                Meeting Link
              </label>
              <input
                required
                type="url"
                name="meetingLink"
                value={form.meetingLink}
                onChange={handleChange}
                placeholder="https://meet.google.com/..."
                className="w-full rounded-xl border border-gray-300 p-3"
              />
            </div>
          ) : (
            <div>
              <label className="mb-2 block text-sm font-medium">
                Interview Location
              </label>
              <input
                required
                name="location"
                value={form.location}
                onChange={handleChange}
                placeholder="Office address"
                className="w-full rounded-xl border border-gray-300 p-3"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={saving || shortlistedApplications.length === 0}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            {saving && <Loader2 className="animate-spin" size={18} />}
            Confirm Interview
          </button>
        </form>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Interviews</p>
          <p className="mt-2 text-3xl font-bold">{interviews.length}</p>
        </div>
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Upcoming / Scheduled</p>
          <p className="mt-2 text-3xl font-bold text-blue-600">
            {interviews.filter(i => i.status === 'scheduled').length}
          </p>
        </div>
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Completed</p>
          <p className="mt-2 text-3xl font-bold text-green-600">
            {interviews.filter(i => i.status === 'completed').length}
          </p>
        </div>
      </div>

      <div>
        <h2 className="mb-4 text-lg font-semibold">All Interviews</h2>

        {interviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <CalendarDays className="mx-auto mb-3 text-gray-400" size={36} />
            <p className="font-medium">No interviews scheduled yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Schedule your first interview with a shortlisted candidate.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {interviews.map(interview => (
              <div
                key={interview._id}
                className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {interview.candidate?.name || 'Candidate'}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {interview.job?.title} · {interview.job?.companyName}
                    </p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(interview.status)}`}>
                    {interview.status}
                  </span>
                </div>

                <div className="grid gap-3 text-sm text-gray-600 sm:grid-cols-2">
                  <p className="flex items-center gap-2">
                    <CalendarDays size={17} />
                    {formatDate(interview.scheduledAt, interview.timeZone)} ({interview.timeZone || 'UTC'})
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock size={17} />
                    {interview.durationMinutes} minutes
                  </p>
                  <p className="flex items-center gap-2">
                    {interview.mode === 'online' ? <Video size={17} /> : <MapPin size={17} />}
                    {interview.mode === 'online' ? 'Online' : 'In person'}
                  </p>
                  <p className="flex items-center gap-2">
                    <User size={17} />
                    {interview.candidate?.email}
                  </p>
                </div>

                {interview.mode === 'online' && interview.meetingLink && (
                  <a
                    href={interview.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-sm font-medium text-indigo-600 hover:underline"
                  >
                    Open meeting link
                  </a>
                )}

                {interview.mode === 'in-person' && (
                  <p className="text-sm text-gray-600">
                    Location: {interview.location}
                  </p>
                )}

                {interview.status === 'scheduled' && (
                  <div className="space-y-3 border-t pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="datetime-local"
                        min={minimumScheduleTime}
                        value={rescheduleDates[interview._id] || ''}
                        onChange={e =>
                          setRescheduleDates(prev => ({
                            ...prev,
                            [interview._id]: e.target.value
                          }))
                        }
                        className="rounded-lg border p-2 text-sm"
                      />
                      <button
                        onClick={() => handleReschedule(interview)}
                        className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-50"
                      >
                        <RefreshCw size={15} />
                        Reschedule
                      </button>
                      <button
                        onClick={() =>
                          updateInterview(interview._id, { status: 'cancelled' })
                        }
                        className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-[1fr_130px_auto]">
                      <input
                        placeholder="Interview feedback..."
                        value={feedbacks[interview._id]?.feedback || ''}
                        onChange={e =>
                          setFeedbacks(prev => ({
                            ...prev,
                            [interview._id]: {
                              ...prev[interview._id],
                              feedback: e.target.value
                            }
                          }))
                        }
                        className="rounded-lg border p-2 text-sm"
                      />

                      <select
                        value={feedbacks[interview._id]?.rating || ''}
                        onChange={e =>
                          setFeedbacks(prev => ({
                            ...prev,
                            [interview._id]: {
                              ...prev[interview._id],
                              rating: e.target.value
                            }
                          }))
                        }
                        className="rounded-lg border p-2 text-sm"
                      >
                        <option value="">Rating</option>
                        {[1, 2, 3, 4, 5].map(n => (
                          <option key={n} value={n}>{n} / 5</option>
                        ))}
                      </select>

                      <button
                        onClick={() => handleFeedback(interview)}
                        className="rounded-lg bg-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-green-700"
                      >
                        Complete & Save
                      </button>
                    </div>
                  </div>
                )}

                {interview.status === 'completed' && (
                  <div className="rounded-xl bg-green-50 p-4 text-sm">
                    <p className="font-semibold text-green-800">
                      Interview Feedback
                    </p>
                    <p className="mt-1 text-green-700">{interview.feedback || 'No feedback added.'}</p>
                    {interview.rating && (
                      <p className="mt-2 flex items-center gap-1 font-medium text-green-800">
                        <Star size={15} />
                        {interview.rating} / 5
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </DashboardLayout>
  )
}

export default InterviewSchedule
