
import mongoose from 'mongoose'
import Application from '../models/application.js'
import Job from '../models/job.js'
import ResumeAnalysis from '../models/resumeAnalysis.js'
import JobMatch from '../models/jobMatch.js'
import Resume from '../models/resume.js'
import cloudinary from '../config/cloudinary.js'
import { sendApplicationStatusEmail } from '../services/applicationNotificationService.js'
import { createNotification } from '../services/notificationService.js'

// ==========================================
// CANDIDATE: APPLY FOR A JOB
// ==========================================
export const applyForJob = async (req, res, next) => {
  try {
    const { jobId, resumeId, resumeUrl = '', coverLetter = '' } = req.body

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

    let resume
    if (resumeId) {
      resume = await Resume.findOne({ _id: resumeId, candidate: req.user._id }).select('_id')
      if (!resume) return res.status(403).json({ success: false, message: 'You can only attach a resume from your own account' })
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
      resume: resume?._id || null,
      coverLetter
    })

    await Promise.all([
      createNotification({ recipient: req.user._id, type: 'application', title: 'Application submitted', message: `Your application for ${job.title} was submitted.`, link: '/candidate/applications' }),
      createNotification({ recipient: job.createdBy, type: 'application', title: 'New candidate application', message: `A candidate applied for ${job.title}.`, link: '/recruiter/applications' })
    ])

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

export const getApplicationResume = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid application ID' })
    const application = await Application.findById(req.params.id).populate('job', 'createdBy')
    if (!application) return res.status(404).json({ success: false, message: 'Application not found' })
    if (!application.job || application.job.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'You are not authorized to view this resume' })
    }
    if (!application.resume) return res.status(404).json({ success: false, message: 'No uploaded resume is attached to this application' })
    const resume = await Resume.findOne({ _id: application.resume, candidate: application.candidate }).select('publicId format originalName')
    if (!resume) return res.status(404).json({ success: false, message: 'Attached resume is unavailable' })
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ success: false, message: 'Resume storage is not configured' })
    }
    const expiresAt = Math.floor(Date.now() / 1000) + 300
    const url = cloudinary.utils.private_download_url(resume.publicId, resume.format, { resource_type: 'raw', type: 'authenticated', expires_at: expiresAt })
    return res.json({ success: true, url, originalName: resume.originalName, expiresAt })
  } catch (error) { next(error) }
}

// ==========================================
// CANDIDATE: GET MY APPLICATIONS
// ==========================================
export const getMyApplications = async (req, res, next) => {
  try {
    const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1))
    const limit = Math.max(1, Math.min(50, Number.parseInt(req.query.limit, 10) || 20))
    const filter = { candidate: req.user._id }
    if (['applied', 'reviewing', 'shortlisted', 'rejected', 'hired'].includes(req.query.status)) filter.status = req.query.status
    const search = req.query.search?.trim().slice(0, 100)
    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const matchingJobs = await Job.find({ $or: [{ title: new RegExp(safeSearch, 'i') }, { companyName: new RegExp(safeSearch, 'i') }] }).distinct('_id')
      filter.job = { $in: matchingJobs }
    }
    const [applications, total, statusCounts] = await Promise.all([
      Application.find(filter)
      .populate({
        path: 'job',
        select: 'title companyName location employmentType workplace status'
      })
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Application.countDocuments(filter),
      Application.aggregate([{ $match: { candidate: req.user._id } }, { $group: { _id: '$status', count: { $sum: 1 } } }])
    ])

    return res.status(200).json({
      success: true,
      total,
      pagination: { page, limit, pages: Math.ceil(total / limit) },
      stats: statusCounts.reduce((result, row) => ({ ...result, [row._id]: row.count }), {}),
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

    const page = Math.max(1, Math.min(100000, Number.parseInt(req.query.page, 10) || 1))
    const limit = Math.max(1, Math.min(50, Number.parseInt(req.query.limit, 10) || 20))
    if (['applied', 'reviewing', 'shortlisted', 'rejected', 'hired'].includes(req.query.status)) filter.status = req.query.status
    const [applications, total, statusCounts] = await Promise.all([
      Application.find(filter)
      .populate({
        path: 'candidate',
        select: 'name email'
      })
      .populate({
        path: 'job',
        select: 'title companyName location'
      })
      .sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Application.countDocuments(filter),
      Application.aggregate([{ $match: { job: { $in: jobIds } } }, { $group: { _id: '$status', count: { $sum: 1 } } }])
    ])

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
      total,
      pagination: { page, limit, pages: Math.ceil(total / limit) },
      stats: statusCounts.reduce((result, row) => ({ ...result, [row._id]: row.count }), {}),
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

    if (previousStatus !== application.status) {
      await createNotification({ recipient: application.candidate, type: 'application_status', title: 'Application status updated', message: `Your application for ${application.job.title} is now ${application.status}.`, link: '/candidate/applications' })
    }

    // Populate candidate and job for notification
    const updatedApplication = await Application.findById(application._id)
      .populate('candidate', 'name email')
      .populate('job', 'title companyName location')

    // Send email only when status actually changes
    if (
      previousStatus !== updatedApplication.status &&
      ['shortlisted', 'rejected', 'hired'].includes(updatedApplication.status)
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
