import { Router } from 'express'
import { protect, authorize } from '../middleware/auth.middleware.js'
import {
  getOverview, listUsers, setUserActive, listJobs, setJobStatus
  , setRecruiterVerification
} from '../controllers/admin.controller.js'

const router = Router()
router.use(protect, authorize('admin'))
router.get('/overview', getOverview)
router.get('/users', listUsers)
router.patch('/users/:id/active', setUserActive)
router.patch('/users/:id/verification', setRecruiterVerification)
router.get('/jobs', listJobs)
router.patch('/jobs/:id/status', setJobStatus)
export default router
