
import cron from 'node-cron'
import { randomUUID } from 'node:crypto'
import InterviewSchedule from '../models/interviewSchedule.js'
import { sendEmail } from '../services/emailService.js'

const formatDate = (date, timeZone) => {
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: timeZone || 'Asia/Kolkata'
  })
}

const reminderFields = {
  '24h': { sent: 'twentyFourHourSentAt', claimed: 'twentyFourHourClaimedUntil', retry: 'twentyFourHourNextAttemptAt' },
  '1h': { sent: 'oneHourSentAt', claimed: 'oneHourClaimedUntil', retry: 'oneHourNextAttemptAt' }
}

const claimReminder = async (interviewId, type, now, range) => {
  const fields = reminderFields[type]
  const lockToken = randomUUID()
  const result = await InterviewSchedule.updateOne({
    _id: interviewId,
    status: 'scheduled',
    scheduledAt: { $gt: range.from, $lte: range.to },
    [`reminders.${fields.sent}`]: null,
    $and: [
      { $or: [
        { [`reminders.${fields.claimed}`]: null },
        { [`reminders.${fields.claimed}`]: { $lte: now } }
      ] },
      { $or: [
        { [`reminders.${fields.retry}`]: null },
        { [`reminders.${fields.retry}`]: { $lte: now } }
      ] }
    ]
  }, {
    $set: {
      [`reminders.${fields.claimed}`]: new Date(now.getTime() + 5 * 60 * 1000),
      [`reminders.${fields.retry}`]: null,
      [`reminders.${type === '24h' ? 'twentyFourHourClaimToken' : 'oneHourClaimToken'}`]: lockToken
    }
  })
  return result.modifiedCount === 1 ? lockToken : null
}

const processReminderType = async (type, range) => {
  const now = new Date()
  const fields = reminderFields[type]
  const due = await InterviewSchedule.find({
    status: 'scheduled',
    scheduledAt: { $gt: range.from, $lte: range.to },
    [`reminders.${fields.sent}`]: null
  }).select('_id').limit(500).lean()

  for (const { _id } of due) {
    let lockToken
    try {
      lockToken = await claimReminder(_id, type, now, range)
      if (!lockToken) continue

      const interview = await InterviewSchedule.findById(_id)
        .populate('candidate', 'name email')
        .populate('job', 'title')
      if (!interview?.candidate?.email || !interview.job) {
        throw new Error('Interview candidate or job is unavailable')
      }

      await sendEmail(createReminderEmail(interview, type))
      await InterviewSchedule.updateOne({
        _id,
        [`reminders.${type === '24h' ? 'twentyFourHourClaimToken' : 'oneHourClaimToken'}`]: lockToken
      }, {
        $set: { [`reminders.${fields.sent}`]: new Date() },
        $unset: { [`reminders.${fields.claimed}`]: 1, [`reminders.${type === '24h' ? 'twentyFourHourClaimToken' : 'oneHourClaimToken'}`]: 1 }
      })
      console.log(`Interview ${type} reminder sent: ${_id}`)
    } catch (error) {
      if (lockToken) {
        await InterviewSchedule.updateOne({
          _id,
          [`reminders.${type === '24h' ? 'twentyFourHourClaimToken' : 'oneHourClaimToken'}`]: lockToken
        }, {
          $set: { [`reminders.${fields.retry}`]: new Date(Date.now() + 5 * 60 * 1000) },
          $unset: { [`reminders.${fields.claimed}`]: 1, [`reminders.${type === '24h' ? 'twentyFourHourClaimToken' : 'oneHourClaimToken'}`]: 1 }
        })
      }
      console.error(`Interview ${type} reminder failed: ${_id}`, error.message)
    }
  }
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

        <p><strong>Date:</strong> ${formatDate(interview.scheduledAt, interview.timeZone)}</p>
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
  const twentyFourHoursLater = new Date(now.getTime() + 24 * 60 * 60 * 1000)

  try {
    await processReminderType('24h', { from: oneHourLater, to: twentyFourHoursLater })
    await processReminderType('1h', { from: now, to: oneHourLater })
  } catch (error) {
    console.error('Interview reminder job failed:', error.message)
  }
}

let reminderTask

export const startInterviewReminderJob = () => {
  if (reminderTask) return reminderTask
  reminderTask = cron.schedule('* * * * *', processReminders, {
    timezone: process.env.SCHEDULER_TIMEZONE || 'UTC'
  })

  console.log('⏰ Interview reminder scheduler started')
  return reminderTask
}
