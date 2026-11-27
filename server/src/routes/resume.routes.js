
import { Router } from 'express'
import { uploadResume } from '../controllers/resume.controller.js'
import upload from '../middleware/resumeUpload.middleware.js'
import { protect, authorize } from '../middleware/auth.middleware.js'

const router = Router()

router.post(
  '/upload',
  protect,
  authorize('candidate'),
  upload.single('resume'),
  uploadResume
)

export default router
