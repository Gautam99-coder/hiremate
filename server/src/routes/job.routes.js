
import { Router } from 'express'

import {
  createJob,
  getJobs,
  getMyJobs,
  getMyJobById,
  getJobById,
  updateJob,
  deleteJob,
  generateJobDescription
} from '../controllers/job.controller.js'


import {
  jobSchema,
  jobUpdateSchema
} from '../validators/job.validator.js'

import {
  protect,
  authorize
} from '../middleware/auth.middleware.js'

import { validate } from '../middleware/validate.middleware.js'
import aiRateLimit from '../middleware/aiRateLimit.middleware.js'

const router = Router()

// Public job discovery
router.get('/', getJobs)

// Recruiter routes
router.get(
  '/mine',
  protect,
  authorize('recruiter'),
  getMyJobs
)

router.get(
  '/mine/:id',
  protect,
  authorize('recruiter'),
  getMyJobById
)

// Create job
router.post(
  '/',
  protect,
  authorize('recruiter'),
  validate(jobSchema),
  createJob
)
// AI job description generator
router.post(
  '/generate-description',
  protect,
  authorize('recruiter'),
  aiRateLimit,
  generateJobDescription
)
// Update job
router.patch(
  '/:id',
  protect,
  authorize('recruiter'),
  validate(jobUpdateSchema),
  updateJob
)

// Delete job
router.delete(
  '/:id',
  protect,
  authorize('recruiter'),
  deleteJob
)

// Public single published job
router.get('/:id', getJobById)

export default router
