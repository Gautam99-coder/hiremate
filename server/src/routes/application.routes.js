
import { Router } from 'express'

import {
  applyForJob,
  getMyApplications,
  getRecruiterApplications,
  updateApplicationStatus,
  getApplicationResume
} from '../controllers/application.controller.js'

import {
  applyJobSchema,
  updateApplicationStatusSchema
} from '../validators/application.validator.js'

import {
  protect,
  authorize
} from '../middleware/auth.middleware.js'

import { validate } from '../middleware/validate.middleware.js'

const router = Router()

// Candidate routes
router.post(
  '/',
  protect,
  authorize('candidate'),
  validate(applyJobSchema),
  applyForJob
)

router.get(
  '/mine',
  protect,
  authorize('candidate'),
  getMyApplications
)

// Recruiter routes
router.get(
  '/recruiter',
  protect,
  authorize('recruiter'),
  getRecruiterApplications
)

router.get('/:id/resume', protect, authorize('recruiter'), getApplicationResume)

router.patch(
  '/:id/status',
  protect,
  authorize('recruiter'),
  validate(updateApplicationStatusSchema),
  updateApplicationStatus
)

export default router
