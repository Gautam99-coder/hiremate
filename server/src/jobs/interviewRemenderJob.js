
import cron from 'node-cron'
import InterviewSchedule from '../models/interviewSchedule.js'
import { sendEmail } from '../services/emailService.js'

const formatDate = (date) => {
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata'
  })
}

const createReminderEmail = (interview, type) => {
  const is24Hour = type === '24h'
  const candidate = interview.candidate
  const job = interview.job

  const meetingDetails = interview.mode === 'online'
    ? `<p><strong>Meeting link:</strong>
       <a href="${interview.meetingLink}">Join Interview</a></p>`
    : `<p><strong>Location:</strong> ${interview.location}</p>`

  return {
    to: candidate.email,
    subject: is24Hour
      ? `Interview Reminder: Tomorrow - ${job.title}`
      : `Interview Reminder: Starting in 1 Hour - ${job.title}`,

    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px">
        <h2>HireMate Interview Reminder</h2>
        <p>Hello ${candidate.name || 'Candidate'},</p>

        <p>
          ${is24Hour
            ? 'Your interview is scheduled for tomorrow.'
            : 'Your interview is starting in approximately one hour.'}
        </p>

        <h3>${job.title}</h3>

        <p><strong>Date:</strong> ${formatDate(interview.scheduledAt)}</p>
        <p><strong>Duration:</strong> ${interview.durationMinutes} minutes</p>
        <p><strong>Mode:</strong> ${interview.mode}</p>

        ${meetingDetails}

        <p>Best of luck with your interview!</p>
        <p>Team HireMate</p>
      </div>
    `
  }
}

const processReminders = async () => {
  const now = new Date()

  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000)
  const twentyFourHoursLater = new Date(
    now.getTime() + 24 * 60 * 60 * 1000
  )

  try {
    // 24-hour reminders: send once within the final 24 hours,
    // but before the one-hour reminder window.
    const interviews24h = await InterviewSchedule.find({
      status: 'scheduled',
      scheduledAt: {
        $gt: oneHourLater,
        $lte: twentyFourHoursLater
      },
      'reminders.twentyFourHourSentAt': null
    })
      .populate('candidate', 'name email')
      .populate('job', 'title')

    for (const interview of interviews24h) {
      try {
        if (!interview.candidate?.email) continue

        await sendEmail(createReminderEmail(interview, '24h'))

        await InterviewSchedule.updateOne(
          {
            _id: interview._id,
            'reminders.twentyFourHourSentAt': null
          },
          {
            $set: {
              'reminders.twentyFourHourSentAt': new Date()
            }
          }
        )

        console.log(`✅ 24h reminder sent: ${interview._id}`)
      } catch (error) {
        console.error(`24h reminder failed: ${interview._id}`, error.message)
      }
    }

    // One-hour reminders
    const interviews1h = await InterviewSchedule.find({
      status: 'scheduled',
      scheduledAt: {
        $gt: now,
        $lte: oneHourLater
      },
      'reminders.oneHourSentAt': null
    })
      .populate('candidate', 'name email')
      .populate('job', 'title')

    for (const interview of interviews1h) {
      try {
        if (!interview.candidate?.email) continue

        await sendEmail(createReminderEmail(interview, '1h'))

        await InterviewSchedule.updateOne(
          {
            _id: interview._id,
            'reminders.oneHourSentAt': null
          },
          {
            $set: {
              'reminders.oneHourSentAt': new Date()
            }
          }
        )

        console.log(`✅ 1h reminder sent: ${interview._id}`)
      } catch (error) {
        console.error(`1h reminder failed: ${interview._id}`, error.message)
      }
    }
  } catch (error) {
    console.error('Interview reminder job failed:', error.message)
  }
}

export const startInterviewReminderJob = () => {
  cron.schedule('* * * * *', processReminders)

  console.log('⏰ Interview reminder scheduler started')
}
