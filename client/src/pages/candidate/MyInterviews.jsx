
import { useEffect, useState } from 'react'
import {
  CalendarDays,
  Clock,
  Video,
  MapPin,
  Loader2,
  CheckCircle2,
  XCircle
} from 'lucide-react'
import api from '../../services/api'
import DashboardLayout from '../../components/layout/DashboardLayout'

const formatDate = (date, timeZone = 'UTC') =>
  new Date(date).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone
  })

const MyInterviews = () => {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await api.get('/interview-schedules/mine')
        setInterviews(response.data.interviews || [])
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load your interviews'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchInterviews()
  }, [])

  const upcoming = interviews.filter(
    i => i.status === 'scheduled' && new Date(i.scheduledAt) >= new Date()
  )

  const past = interviews.filter(
    i => !upcoming.some(upcomingInterview => upcomingInterview._id === i._id)
  )

  const statusStyle = status => {
    if (status === 'scheduled') return 'bg-blue-100 text-blue-700'
    if (status === 'completed') return 'bg-green-100 text-green-700'
    return 'bg-red-100 text-red-700'
  }

  if (loading) {
    return (
      <DashboardLayout role="candidate"><div className="flex justify-center py-20"><Loader2 className="animate-spin" size={32} /></div></DashboardLayout>
    )
  }

  const InterviewCard = ({ interview }) => (
    <div className="space-y-4 rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            {interview.job?.title || 'Interview'}
          </h3>
          <p className="text-sm text-gray-500">
            {interview.job?.companyName}
          </p>
        </div>

        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle(interview.status)}`}>
          {interview.status}
        </span>
      </div>

      <div className="space-y-3 text-sm text-gray-600">
        <p className="flex items-center gap-2">
          <CalendarDays size={17} />
          {formatDate(interview.scheduledAt, interview.timeZone)} ({interview.timeZone || 'UTC'})
        </p>

        <p className="flex items-center gap-2">
          <Clock size={17} />
          Duration: {interview.durationMinutes} minutes
        </p>

        <p className="flex items-center gap-2">
          {interview.mode === 'online' ? <Video size={17} /> : <MapPin size={17} />}
          {interview.mode === 'online' ? 'Online Interview' : 'In-person Interview'}
        </p>

        <p>
          Recruiter: {interview.recruiter?.name || 'Recruiter'}
        </p>
      </div>

      {interview.status === 'scheduled' && interview.mode === 'online' && (
        <a
          href={interview.meetingLink}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          <Video size={17} />
          Join Interview
        </a>
      )}

      {interview.status === 'scheduled' && interview.mode === 'in-person' && (
        <div className="rounded-xl bg-indigo-50 p-4 text-sm text-indigo-800">
          <strong>Interview Location</strong>
          <p className="mt-1">{interview.location}</p>
        </div>
      )}

      {interview.status === 'completed' && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-800">
          <p className="flex items-center gap-2 font-semibold">
            <CheckCircle2 size={17} />
            Interview completed
          </p>
          {interview.feedback && (
            <p className="mt-2">{interview.feedback}</p>
          )}
          {interview.rating && (
            <p className="mt-2 font-medium">
              Recruiter rating: {interview.rating} / 5
            </p>
          )}
        </div>
      )}

      {interview.status === 'cancelled' && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <XCircle size={17} />
          This interview has been cancelled.
        </div>
      )}
    </div>
  )

  return (
    <DashboardLayout role="candidate">
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          My Interviews
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          View your interview schedules and meeting details.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Upcoming Interviews ({upcoming.length})
        </h2>

        {upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <CalendarDays className="mx-auto mb-3 text-gray-400" size={36} />
            <p className="font-medium">No upcoming interviews</p>
            <p className="mt-1 text-sm text-gray-500">
              Your scheduled interviews will appear here.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {upcoming.map(interview => (
              <InterviewCard key={interview._id} interview={interview} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">
          Interview History ({past.length})
        </h2>

        {past.length === 0 ? (
          <p className="text-sm text-gray-500">No interview history yet.</p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {past.map(interview => (
              <InterviewCard key={interview._id} interview={interview} />
            ))}
          </div>
        )}
      </section>
    </div>
    </DashboardLayout>
  )
}

export default MyInterviews
