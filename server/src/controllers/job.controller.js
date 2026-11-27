
import mongoose from 'mongoose'
import Job from '../models/job.js'

// ==========================================
// CREATE JOB
// ==========================================
export const createJob = async (req, res, next) => {
  try {
    const job = await Job.create({
      ...req.body,
      createdBy: req.user._id
    })

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// GET ALL PUBLISHED JOBS (PUBLIC)
// ==========================================
export const getJobs = async (req, res, next) => {
  try {
    const {
      search = '',
      location = '',
      type = '',
      page = '1'
    } = req.query

    const pageNumber = Math.max(1, Number(page) || 1)
    const limit = 10

    const filter = {
      status: 'published'
    }

    // Search by job title, company or skills
    if (search.trim()) {
      filter.$text = {
        $search: search.trim()
      }
    }

    // Filter by location
    if (location.trim()) {
      filter.location = {
        $regex: location.trim(),
        $options: 'i'
      }
    }

    // Filter by employment type
    if (type) {
      filter.employmentType = type
    }

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('createdBy', 'name')
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * limit)
        .limit(limit),

      Job.countDocuments(filter)
    ])

    res.status(200).json({
      success: true,
      jobs,
      pagination: {
        total,
        page: pageNumber,
        limit,
        pages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// GET ALL JOBS CREATED BY RECRUITER
// ==========================================
export const getMyJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({
      createdBy: req.user._id
    }).sort({
      createdAt: -1
    })

    res.status(200).json({
      success: true,
      total: jobs.length,
      jobs
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// GET SINGLE JOB CREATED BY RECRUITER
// ==========================================
export const getMyJobById = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      })
    }

    const job = await Job.findOne({
      _id: id,
      createdBy: req.user._id
    })

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      })
    }

    res.status(200).json({
      success: true,
      job
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// GET SINGLE PUBLISHED JOB (PUBLIC)
// ==========================================
export const getJobById = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      })
    }

    const job = await Job.findOne({
      _id: id,
      status: 'published'
    }).populate('createdBy', 'name')

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      })
    }

    res.status(200).json({
      success: true,
      job
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// UPDATE RECRUITER'S JOB
// ==========================================
export const updateJob = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      })
    }

    const job = await Job.findOne({
      _id: id,
      createdBy: req.user._id
    })

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      })
    }

    Object.assign(job, req.body)

    await job.save()

    res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      job
    })
  } catch (error) {
    next(error)
  }
}

// ==========================================
// DELETE RECRUITER'S JOB
// ==========================================
export const deleteJob = async (req, res, next) => {
  try {
    const { id } = req.params

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid job ID'
      })
    }

    const job = await Job.findOneAndDelete({
      _id: id,
      createdBy: req.user._id
    })

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      })
    }

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully'
    })
  } catch (error) {
    next(error)
  }
}
