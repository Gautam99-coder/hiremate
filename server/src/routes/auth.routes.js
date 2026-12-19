import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { register, login, logout, getMe, updateMe, requestPasswordReset, resetPassword, changePassword, googleSignIn, uploadAvatar, requestRecruiterVerification, verifyEmail, resendVerification } from '../controllers/auth.controller.js'
import { protect } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import avatarUpload from '../middleware/avatarUpload.middleware.js'
import { registerSchema, loginSchema, profileUpdateSchema, forgotPasswordSchema, resetPasswordSchema, changePasswordSchema, googleSignInSchema, verifyEmailSchema, resendVerificationSchema } from '../validators/auth.validator.js'

const router = Router()
const authAttempts = rateLimit({ windowMs: 15 * 60 * 1000, limit: 12, standardHeaders: 'draft-8', legacyHeaders: false })
const resetAttempts = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: 'draft-8', legacyHeaders: false })
router.post('/register', validate(registerSchema), register)
router.post('/login', authAttempts, validate(loginSchema), login)
router.post('/google', authAttempts, validate(googleSignInSchema), googleSignIn)
router.post('/verify-email', resetAttempts, validate(verifyEmailSchema), verifyEmail)
router.post('/resend-verification', resetAttempts, validate(resendVerificationSchema), resendVerification)
router.post('/forgot-password', resetAttempts, validate(forgotPasswordSchema), requestPasswordReset)
router.post('/reset-password', resetAttempts, validate(resetPasswordSchema), resetPassword)
router.post('/logout', logout)
router.get('/me', protect, getMe)
router.patch('/me', protect, validate(profileUpdateSchema), updateMe)
router.patch('/password', protect, validate(changePasswordSchema), changePassword)
router.post('/avatar', protect, avatarUpload.single('avatar'), uploadAvatar)
router.post('/recruiter-verification', protect, requestRecruiterVerification)
export default router
