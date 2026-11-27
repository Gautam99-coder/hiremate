
import mongoose from 'mongoose'
import Application from '../models/application.js'
import Job from '../models/job.js'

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

    res.status(201).json({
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

    res.status(200).json({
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

    // Optional filter by a particular job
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

    res.status(200).json({
      success: true,
      total: applications.length,
      applications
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

    application.status = status
    await application.save()

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      application
    })
  } catch (error) {
    next(error)
  }
}
