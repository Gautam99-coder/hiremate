
import { Router } from 'express'
import { uploadResume, listMyResumes, getMyResumeAccessUrl } from '../controllers/resume.controller.js'
import upload from '../middleware/resumeUpload.middleware.js'
import { protect, authorize } from '../middleware/auth.middleware.js'

const router = Router()

router.get('/mine', protect, authorize('candidate'), listMyResumes)
router.get('/:id/access-url', protect, authorize('candidate'), getMyResumeAccessUrl)

router.post(
  '/upload',
  protect,
  authorize('candidate'),
  upload.single('resume'),
  uploadResume
)

export default router
