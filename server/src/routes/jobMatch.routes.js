
import { Router } from 'express'

import {
  matchResumeWithJob,
  getMyJobMatch
} from '../controllers/jobMatch.controller.js'

import {
  protect,
  authorize
} from '../middleware/auth.middleware.js'
import aiRateLimit from '../middleware/aiRateLimit.middleware.js'

const router = Router()

router.post(
  '/:jobId/match',
  protect,
  authorize('candidate'),
  aiRateLimit,
  matchResumeWithJob
)

router.get(
  '/:jobId',
  protect,
  authorize('candidate'),
  getMyJobMatch
)

export default router
