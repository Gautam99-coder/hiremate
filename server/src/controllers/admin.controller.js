import mongoose from 'mongoose'
import User from '../models/user.js'
import Job from '../models/job.js'
import Application from '../models/application.js'
import InterviewSchedule from '../models/interviewSchedule.js'
import { createNotification } from '../services/notificationService.js'

const escapeRegex = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const pageArgs = query => ({
  page: Math.max(1, Math.min(100000, Number.parseInt(query.page, 10) || 1)),
  limit: Math.max(1, Math.min(100, Number.parseInt(query.limit, 10) || 20))
})

export const getOverview = async (req, res, next) => {
  try {
    const [users, candidates, recruiters, jobs, activeJobs, applications, interviews,
      userGrowth, jobTrend, applicationTrend, funnel, recruiterActivity] = await Promise.all([
      User.countDocuments(), User.countDocuments({ role: 'candidate' }),
      User.countDocuments({ role: 'recruiter' }), Job.countDocuments(),
      Job.countDocuments({ status: 'published' }), Application.countDocuments(),
      InterviewSchedule.countDocuments(),
      User.aggregate([{ $match: { createdAt: { $gte: new Date(Date.now() - 180 * 86400000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Job.aggregate([{ $match: { createdAt: { $gte: new Date(Date.now() - 180 * 86400000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Application.aggregate([{ $match: { createdAt: { $gte: new Date(Date.now() - 180 * 86400000) } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Job.aggregate([{ $group: { _id: '$createdBy', jobs: { $sum: 1 }, activeJobs: { $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] } } } },
        { $sort: { jobs: -1 } }, { $limit: 10 }, { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'recruiter' } },
        { $unwind: { path: '$recruiter', preserveNullAndEmptyArrays: true } },
        { $project: { jobs: 1, activeJobs: 1, name: '$recruiter.name', email: '$recruiter.email' } }])
    ])
    res.json({ success: true, overview: { users, candidates, recruiters, jobs, activeJobs, applications, interviews,
      trends: { users: userGrowth, jobs: jobTrend, applications: applicationTrend }, funnel, recruiterActivity } })
  } catch (error) { next(error) }
}

export const listUsers = async (req, res, next) => {
  try {
    const { page, limit } = pageArgs(req.query)
    const filter = {}
    if (['candidate', 'recruiter', 'admin'].includes(req.query.role)) filter.role = req.query.role
    if (['true', 'false'].includes(req.query.active)) filter.isActive = req.query.active === 'true'
    if (req.query.search?.trim()) {
      const term = new RegExp(escapeRegex(req.query.search.trim().slice(0, 100)), 'i')
      filter.$or = [{ name: term }, { email: term }]
    }
    const [users, total] = await Promise.all([
      User.find(filter).select('name email role isActive recruiterVerification recruiterVerificationNote companyName companyWebsite createdAt updatedAt').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      User.countDocuments(filter)
    ])
    res.json({ success: true, users, pagination: { total, page, limit, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export const setRecruiterVerification = async (req, res, next) => {
  try {
    const { id } = req.params
    const { status, note = '' } = req.body
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid user ID' })
    if (!['verified', 'rejected'].includes(status) || typeof note !== 'string' || note.length > 500) {
      return res.status(400).json({ success: false, message: 'Provide a valid verification decision and note' })
    }
    const user = await User.findOne({ _id: id, role: 'recruiter' })
    if (!user) return res.status(404).json({ success: false, message: 'Recruiter not found' })
    user.recruiterVerification = status
    user.recruiterVerificationNote = note.trim()
    await user.save()
    await createNotification({ recipient: user._id, type: 'account', title: `Company verification ${status}`, message: note.trim() || `Your company profile was ${status}.`, link: '/recruiter/profile' })
    res.json({ success: true, user: { _id: user._id, name: user.name, recruiterVerification: user.recruiterVerification, recruiterVerificationNote: user.recruiterVerificationNote } })
  } catch (error) { next(error) }
}

export const setUserActive = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid user ID' })
    if (typeof req.body.isActive !== 'boolean') return res.status(400).json({ success: false, message: 'isActive must be a boolean' })
    const target = await User.findById(id)
    if (!target) return res.status(404).json({ success: false, message: 'User not found' })
    if (!req.body.isActive && target._id.equals(req.user._id)) return res.status(400).json({ success: false, message: 'You cannot deactivate your own account' })
    if (!req.body.isActive && target.role === 'admin' && await User.countDocuments({ role: 'admin', isActive: true }) <= 1) {
      return res.status(400).json({ success: false, message: 'The last active administrator cannot be deactivated' })
    }
    target.isActive = req.body.isActive
    await target.save()
    res.json({ success: true, user: { _id: target._id, name: target.name, email: target.email, role: target.role, isActive: target.isActive } })
  } catch (error) { next(error) }
}

export const listJobs = async (req, res, next) => {
  try {
    const { page, limit } = pageArgs(req.query)
    const filter = {}
    if (['draft', 'published', 'closed'].includes(req.query.status)) filter.status = req.query.status
    if (req.query.search?.trim()) {
      const term = new RegExp(escapeRegex(req.query.search.trim().slice(0, 100)), 'i')
      filter.$or = [{ title: term }, { companyName: term }, { location: term }]
    }
    const [jobs, total] = await Promise.all([
      Job.find(filter).populate('createdBy', 'name email').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Job.countDocuments(filter)
    ])
    res.json({ success: true, jobs, pagination: { total, page, limit, pages: Math.ceil(total / limit) } })
  } catch (error) { next(error) }
}

export const setJobStatus = async (req, res, next) => {
  try {
    const { id } = req.params
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid job ID' })
    if (!['draft', 'published', 'closed'].includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid job status' })
    const existingJob = await Job.findById(id).select('status')
    if (!existingJob) return res.status(404).json({ success: false, message: 'Job not found' })
    const statusChanged = existingJob.status !== req.body.status
    const job = await Job.findByIdAndUpdate(id, { status: req.body.status }, { new: true, runValidators: true }).populate('createdBy', 'name email')
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' })
    if (statusChanged) {
      await createNotification({ recipient: job.createdBy?._id, type: 'job_update', title: 'Job listing updated', message: `Your ${job.title} listing is now ${job.status}.`, link: '/recruiter/jobs' })
      const applications = await Application.find({ job: job._id }).select('candidate').lean()
      await Promise.all(applications.map(application => createNotification({ recipient: application.candidate, type: 'job_update', title: 'Job listing updated', message: `${job.title} is now ${job.status}.`, link: '/candidate/applications' })))
    }
    res.json({ success: true, job })
  } catch (error) { next(error) }
}
