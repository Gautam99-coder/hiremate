
import { sendEmail } from './emailService.js'

const formatDate = (date, timeZone) => {
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: timeZone || 'Asia/Kolkata'
  })
}

const sendInterviewNotification = async (interview, type) => {
  const candidate = interview.candidate
  const job = interview.job

  if (!candidate?.email) {
    console.warn('Candidate email unavailable:', interview._id)
    return
  }

  const isScheduled = type === 'scheduled'
  const isUpdated = type === 'updated'
  const isCancelled = type === 'cancelled'

  const subject = isScheduled
    ? `Interview Scheduled - ${job.title}`
    : isUpdated
      ? `Interview Rescheduled - ${job.title}`
      : `Interview Cancelled - ${job.title}`

  const heading = isScheduled
    ? 'Your Interview Has Been Scheduled!'
    : isUpdated
      ? 'Your Interview Has Been Rescheduled'
      : 'Your Interview Has Been Cancelled'

  const details = isCancelled
    ? '<p>Your interview has been cancelled by the recruiter. Please contact the recruitment team if you have questions.</p>'
    : `
      <p><strong>Date:</strong> ${formatDate(interview.scheduledAt, interview.timeZone)}</p>
      <p><strong>Duration:</strong> ${interview.durationMinutes} minutes</p>
      <p><strong>Mode:</strong> ${interview.mode}</p>
      ${
        interview.mode === 'online'
          ? `<p><strong>Meeting Link:</strong>
              <a href="${interview.meetingLink}">Join Interview</a></p>`
          : `<p><strong>Location:</strong> ${interview.location}</p>`
      }
    `

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#333">
      <h2 style="color:#2563eb">HireMate</h2>

      <h3>${heading}</h3>

      <p>Hello ${candidate.name || 'Candidate'},</p>

      <p>Regarding your application for
        <strong>${job.title}</strong>:
      </p>

      ${details}

      <p>Thank you for using HireMate.</p>

      <p>Best regards,<br>HireMate Recruitment Team</p>
    </div>
  `

  return sendEmail({
    to: candidate.email,
    subject,
    html
  })
}

export const sendInterviewScheduledEmail = (interview) =>
  sendInterviewNotification(interview, 'scheduled')

export const sendInterviewUpdatedEmail = (interview) =>
  sendInterviewNotification(interview, 'updated')

export const sendInterviewCancelledEmail = (interview) =>
  sendInterviewNotification(interview, 'cancelled')
