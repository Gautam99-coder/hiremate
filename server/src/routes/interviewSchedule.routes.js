import { Router } from 'express'

import {
  createInterviewSchedule,
  getRecruiterInterviews,
  getMyInterviews,
  updateInterviewSchedule
} from '../controllers/interviewSchedule.controller.js'

import {
  protect,
  authorize
} from '../middleware/auth.middleware.js'

const router = Router()

// All interview scheduling routes require authentication
router.use(protect)

// Candidate
router.get(
  '/mine',
  authorize('candidate'),
  getMyInterviews
)

// Recruiter
router.post(
  '/',
  authorize('recruiter'),
  createInterviewSchedule
)

router.get(
  '/recruiter',
  authorize('recruiter'),
  getRecruiterInterviews
)

router.patch(
  '/:id',
  authorize('recruiter'),
  updateInterviewSchedule
)

export default router