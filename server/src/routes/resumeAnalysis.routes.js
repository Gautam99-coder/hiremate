import { Router } from 'express'

import {
  analyzeResume,
  getMyResumeAnalysis
} from '../controllers/resumeAnalysis.controller.js'

import {
  protect,
  authorize
} from '../middleware/auth.middleware.js'
import aiRateLimit from '../middleware/aiRateLimit.middleware.js'

const router = Router()

router.get(
  '/mine',
  protect,
  authorize('candidate'),
  getMyResumeAnalysis
)

router.post(
  '/:resumeId/analyze',
  protect,
  authorize('candidate'),
  aiRateLimit,
  analyzeResume
)

export default router
