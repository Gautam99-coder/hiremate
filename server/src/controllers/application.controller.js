
import mongoose from 'mongoose'
import Application from '../models/application.js'
import Job from '../models/job.js'
import ResumeAnalysis from '../models/resumeAnalysis.js'
import JobMatch from '../models/jobMatch.js'
import { sendApplicationStatusEmail } from '../services/applicationNotificationService.js'

// ==========================================
// CANDIDATE: APPLY FOR A JOB
// ==========================================
export const applyForJob = async (req, res, next) => {
  try {
    const { jobId, resumeUrl = '', coverLetter = '' } = req.body

    const job = await Job.findOne({
      _id: jobId,
      status: 'published'
    })

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found or no longer accepting applications'
      })
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      candidate: req.user._id
    })

    if (existingApplication) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job'
      })
    }

    const application = await Application.create({
      job: jobId,
      candidate: req.user._id,
      resumeUrl,
      coverLetter
    })

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'You have already applied for this job'
      })
    }

    next(error)
  }
}

// ==========================================
// CANDIDATE: GET MY APPLICATIONS
// ==========================================
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await Application.find({
      candidate: req.user._id
    })
      .populate({
        path: 'job',
        select: 'title companyName location employmentType workplace status'
      })
      .sort({ createdAt: -1 })

    return res.status(200).json({
      success: true,
      total: applications.length,
      applications
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// RECRUITER: GET APPLICATIONS FOR OWN JOBS
// ==========================================
export const getRecruiterApplications = async (req, res, next) => {
  try {
    const recruiterJobs = await Job.find({
      createdBy: req.user._id
    }).select('_id')

    const jobIds = recruiterJobs.map(job => job._id)

    const filter = {
      job: { $in: jobIds }
    }

    if (req.query.jobId) {
      if (!mongoose.isValidObjectId(req.query.jobId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid job ID'
        })
      }

      const belongsToRecruiter = jobIds.some(
        id => id.toString() === req.query.jobId
      )

      if (!belongsToRecruiter) {
        return res.status(403).json({
          success: false,
          message: 'You do not own this job'
        })
      }

      filter.job = req.query.jobId
    }

    const applications = await Application.find(filter)
      .populate({
        path: 'candidate',
        select: 'name email'
      })
      .populate({
        path: 'job',
        select: 'title companyName location'
      })
      .sort({ createdAt: -1 })

    const candidateIds = [
      ...new Set(
        applications
          .filter(app => app.candidate)
          .map(app => app.candidate._id.toString())
      )
    ]

    const applicationJobIds = [
      ...new Set(
        applications
          .filter(app => app.job)
          .map(app => app.job._id.toString())
      )
    ]

    const [resumeAnalyses, jobMatches] = await Promise.all([
      ResumeAnalysis.find({
        candidate: { $in: candidateIds }
      })
        .select(
          'candidate overallScore summary skills experienceSummary education strengths improvements recommendedRoles createdAt'
        )
        .sort({ createdAt: -1 })
        .lean(),

      JobMatch.find({
        candidate: { $in: candidateIds },
        job: { $in: applicationJobIds }
      })
        .select(
          'candidate job matchScore matchedSkills missingSkills relevantExperience explanation recommendations createdAt'
        )
        .lean()
    ])

    const analysisMap = new Map()

    for (const analysis of resumeAnalyses) {
      const candidateId = analysis.candidate.toString()

      if (!analysisMap.has(candidateId)) {
        analysisMap.set(candidateId, analysis)
      }
    }

    const matchMap = new Map()

    for (const match of jobMatches) {
      const key = `${match.candidate.toString()}_${match.job.toString()}`
      matchMap.set(key, match)
    }

    const applicationsWithInsights = applications.map(application => {
      const candidateId = application.candidate?._id?.toString()
      const jobId = application.job?._id?.toString()

      const resumeAnalysis = candidateId
        ? analysisMap.get(candidateId) || null
        : null

      const jobMatch =
        candidateId && jobId
          ? matchMap.get(`${candidateId}_${jobId}`) || null
          : null

      return {
        ...application.toObject(),
        aiInsights: {
          resumeAnalysis,
          jobMatch
        }
      }
    })

    return res.status(200).json({
      success: true,
      total: applicationsWithInsights.length,
      applications: applicationsWithInsights
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// RECRUITER: UPDATE APPLICATION STATUS
// ==========================================
export const updateApplicationStatus = async (req, res, next) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID'
      })
    }

    if (typeof status !== 'string' || !status.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid application status'
      })
    }

    const application = await Application.findById(id)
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
        message: 'You are not authorized to manage this application'
      })
    }

    const previousStatus = application.status
    application.status = status.trim()

    await application.save()

    // Populate candidate and job for notification
    const updatedApplication = await Application.findById(application._id)
      .populate('candidate', 'name email')
      .populate('job', 'title companyName location')

    // Send email only when status actually changes
    if (
      previousStatus !== updatedApplication.status &&
      ['shortlisted', 'rejected', 'selected'].includes(updatedApplication.status)
    ) {
      try {
        await sendApplicationStatusEmail(
          updatedApplication,
          updatedApplication.status
        )

        console.log(
          `Application status email sent: ${updatedApplication.status}`
        )
      } catch (emailError) {
        console.error(
          'Application status email failed:',
          emailError.message
        )
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      application: updatedApplication
    })
  } catch (error) {
    next(error)
  }
}
