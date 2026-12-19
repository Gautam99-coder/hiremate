
import mongoose from 'mongoose'
import InterviewSchedule from '../models/interviewSchedule.js'
import Application from '../models/application.js'
import {
  sendInterviewScheduledEmail,
  sendInterviewUpdatedEmail,
  sendInterviewCancelledEmail
} from '../services/interviewNotificationService.js'
import { createNotification } from '../services/notificationService.js'

// ==========================================
// RECRUITER: SCHEDULE AN INTERVIEW
// ==========================================
export const createInterviewSchedule = async (req, res, next) => {
  try {
    const {
      applicationId,
      scheduledAt,
      timeZone = 'UTC',
      durationMinutes = 30,
      mode,
      meetingLink = '',
      location = ''
    } = req.body

    if (!mongoose.isValidObjectId(applicationId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID'
      })
    }

    const interviewDate = new Date(scheduledAt)

    if (!scheduledAt || Number.isNaN(interviewDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid interview date and time'
      })
    }

    if (interviewDate <= new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Interview must be scheduled for a future date'
      })
    }

    try {
      new Intl.DateTimeFormat('en-US', { timeZone }).format(interviewDate)
    } catch {
      return res.status(400).json({ success: false, message: 'Please provide a valid IANA time zone' })
    }

    if (
      !Number.isInteger(Number(durationMinutes)) ||
      Number(durationMinutes) < 15 ||
      Number(durationMinutes) > 240
    ) {
      return res.status(400).json({
        success: false,
        message: 'Duration must be between 15 and 240 minutes'
      })
    }

    if (!['online', 'in-person'].includes(mode)) {
      return res.status(400).json({
        success: false,
        message: 'Mode must be online or in-person'
      })
    }

    if (mode === 'online' && !meetingLink.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Meeting link is required for online interviews'
      })
    }

    if (mode === 'in-person' && !location.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Location is required for in-person interviews'
      })
    }

    const application = await Application.findById(applicationId)
      .populate('job')

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      })
    }

    if (
      !application.job ||
      application.job.createdBy.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to schedule this interview'
      })
    }

    if (application.status !== 'shortlisted') {
      return res.status(400).json({
        success: false,
        message: 'Only shortlisted candidates can be scheduled for interviews'
      })
    }

    const interview = await InterviewSchedule.create({
      application: application._id,
      job: application.job._id,
      candidate: application.candidate,
      recruiter: req.user._id,
      scheduledAt: interviewDate,
      timeZone,
      durationMinutes: Number(durationMinutes),
      mode,
      meetingLink: mode === 'online' ? meetingLink.trim() : '',
      location: mode === 'in-person' ? location.trim() : ''
    })

    const populatedInterview = await InterviewSchedule.findById(interview._id)
      .populate('candidate', 'name email')
      .populate('job', 'title companyName location')
      .populate('application', 'status')

    await createNotification({ recipient: application.candidate, type: 'interview', title: 'Interview scheduled', message: `An interview for ${application.job.title} has been scheduled.`, link: '/candidate/interviews' })

    // Send interview confirmation email
    try {
      await sendInterviewScheduledEmail(populatedInterview)
    } catch (emailError) {
      console.error(
        'Interview scheduled email failed:',
        emailError.message
      )
    }

    return res.status(201).json({
      success: true,
      message: 'Interview scheduled successfully',
      interview: populatedInterview
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// RECRUITER: GET OWN INTERVIEWS
// ==========================================
export const getRecruiterInterviews = async (req, res, next) => {
  try {
    const interviews = await InterviewSchedule.find({
      recruiter: req.user._id
    })
      .populate('candidate', 'name email')
      .populate('job', 'title companyName location')
      .populate('application', 'status')
      .sort({ scheduledAt: 1 })

    return res.status(200).json({
      success: true,
      total: interviews.length,
      interviews
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// CANDIDATE: GET MY INTERVIEWS
// ==========================================
export const getMyInterviews = async (req, res, next) => {
  try {
    const interviews = await InterviewSchedule.find({
      candidate: req.user._id
    })
      .populate('recruiter', 'name email')
      .populate('job', 'title companyName location')
      .populate('application', 'status')
      .sort({ scheduledAt: 1 })

    return res.status(200).json({
      success: true,
      total: interviews.length,
      interviews
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// RECRUITER: UPDATE / RESCHEDULE / CANCEL
// ==========================================
export const updateInterviewSchedule = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid interview ID'
      })
    }

    const interview = await InterviewSchedule.findOne({
      _id: id,
      recruiter: req.user._id
    })

    if (!interview) {
      return res.status(404).json({
        success: false,
        message: 'Interview not found'
      })
    }

    // Save previous state before making changes
    const previousScheduledAt = new Date(interview.scheduledAt).getTime()
    const previousStatus = interview.status

    const {
      scheduledAt,
      timeZone,
      durationMinutes,
      mode,
      meetingLink,
      location,
      status,
      feedback,
      rating
    } = req.body

    if (
      interview.status === 'cancelled' &&
      status !== 'scheduled'
    ) {
      return res.status(400).json({
        success: false,
        message: 'A cancelled interview can only be reopened as scheduled'
      })
    }

    if (
      status &&
      !['scheduled', 'completed', 'cancelled'].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid interview status'
      })
    }

    // Update interview date
    if (scheduledAt !== undefined) {
      const newDate = new Date(scheduledAt)

      if (
        Number.isNaN(newDate.getTime()) ||
        newDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: 'Rescheduled interview must have a valid future date'
        })
      }

      interview.scheduledAt = newDate
    }

    if (timeZone !== undefined) {
      try {
        new Intl.DateTimeFormat('en-US', { timeZone }).format(interview.scheduledAt)
      } catch {
        return res.status(400).json({ success: false, message: 'Please provide a valid IANA time zone' })
      }
      interview.timeZone = timeZone
    }

    // Update duration
    if (durationMinutes !== undefined) {
      const duration = Number(durationMinutes)

      if (
        !Number.isInteger(duration) ||
        duration < 15 ||
        duration > 240
      ) {
        return res.status(400).json({
          success: false,
          message: 'Duration must be between 15 and 240 minutes'
        })
      }

      interview.durationMinutes = duration
    }

    // Update interview mode
    if (mode !== undefined) {
      if (!['online', 'in-person'].includes(mode)) {
        return res.status(400).json({
          success: false,
          message: 'Mode must be online or in-person'
        })
      }

      interview.mode = mode
    }

    if (meetingLink !== undefined) {
      interview.meetingLink = meetingLink.trim()
    }

    if (location !== undefined) {
      interview.location = location.trim()
    }

    // Validate mode details
    if (
      interview.mode === 'online' &&
      !interview.meetingLink
    ) {
      return res.status(400).json({
        success: false,
        message: 'Meeting link is required for online interviews'
      })
    }

    if (
      interview.mode === 'in-person' &&
      !interview.location
    ) {
      return res.status(400).json({
        success: false,
        message: 'Location is required for in-person interviews'
      })
    }

    // Update status
    if (status !== undefined) {
      interview.status = status
    }

    // Update feedback
    if (feedback !== undefined) {
      if (feedback.length > 3000) {
        return res.status(400).json({
          success: false,
          message: 'Feedback cannot exceed 3000 characters'
        })
      }

      interview.feedback = feedback.trim()
    }

    // Update rating
    if (rating !== undefined) {
      if (
        rating !== null &&
        (
          !Number.isInteger(Number(rating)) ||
          Number(rating) < 1 ||
          Number(rating) > 5
        )
      ) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be between 1 and 5'
        })
      }

      interview.rating =
        rating === null ? null : Number(rating)
    }

    // Feedback only after completion
    if (
      (feedback !== undefined || rating !== undefined) &&
      interview.status !== 'completed'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Complete the interview before submitting feedback or rating'
      })
    }

    // Detect changes
    const dateChanged =
      interview.scheduledAt.getTime() !== previousScheduledAt

    const wasRescheduled =
      previousStatus === 'scheduled' &&
      interview.status === 'scheduled' &&
      dateChanged

    const wasCancelled =
      previousStatus !== 'cancelled' &&
      interview.status === 'cancelled'

    const wasReopened =
      previousStatus === 'cancelled' &&
      interview.status === 'scheduled'

    // Reset reminders when interview date changes or interview is reopened
    if (wasRescheduled || wasReopened) {
      interview.reminders = {
        twentyFourHourSentAt: null,
        oneHourSentAt: null,
        twentyFourHourClaimedUntil: null,
        oneHourClaimedUntil: null,
        twentyFourHourNextAttemptAt: null,
        oneHourNextAttemptAt: null,
        twentyFourHourClaimToken: null,
        oneHourClaimToken: null
      }
    }

    await interview.save()

    if (wasCancelled || wasRescheduled || wasReopened) {
      const populatedJob = await interview.populate('job', 'title')
      await createNotification({ recipient: interview.candidate, type: 'interview', title: wasCancelled ? 'Interview cancelled' : 'Interview updated', message: wasCancelled ? `Your interview for ${populatedJob.job?.title || 'a position'} was cancelled.` : `Your interview for ${populatedJob.job?.title || 'a position'} was updated.`, link: '/candidate/interviews' })
    }

    // Get updated populated interview
    const updatedInterview = await InterviewSchedule.findById(interview._id)
      .populate('candidate', 'name email')
      .populate('job', 'title companyName location')
      .populate('application', 'status')

    // Send notification emails
    try {
      if (wasCancelled) {
        await sendInterviewCancelledEmail(updatedInterview)
      } else if (wasRescheduled || wasReopened) {
        await sendInterviewUpdatedEmail(updatedInterview)
      }
    } catch (emailError) {
      console.error(
        'Interview notification failed:',
        emailError.message
      )
    }

    return res.status(200).json({
      success: true,
      message: 'Interview updated successfully',
      interview: updatedInterview
    })
  } catch (error) {
    next(error)
  }
}
