
import { Router } from 'express'

import {
  generateInterviewQuestions,
  getInterviewKit
} from '../controllers/interview.controller.js'

import {
  protect,
  authorize
} from '../middleware/auth.middleware.js'

const router = Router()

router.use(protect, authorize('recruiter'))

router.post('/:jobId/generate', generateInterviewQuestions)

router.get('/:jobId', getInterviewKit)

export default router
