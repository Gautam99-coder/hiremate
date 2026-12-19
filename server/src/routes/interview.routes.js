
import { Router } from 'express'

import {
  generateInterviewQuestions,
  getInterviewKit
} from '../controllers/interview.controller.js'

import {
  protect,
  authorize
} from '../middleware/auth.middleware.js'
import aiRateLimit from '../middleware/aiRateLimit.middleware.js'

const router = Router()

router.use(protect, authorize('recruiter'))

router.post('/:jobId/generate', aiRateLimit, generateInterviewQuestions)

router.get('/:jobId', getInterviewKit)

export default router
