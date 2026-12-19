
import { Router } from 'express'
import { getEmailProvider } from '../config/email.js'

const router = Router()

router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'HireMate API is running',
    emailProvider: getEmailProvider() || 'none',
    skipVerification: process.env.SKIP_EMAIL_VERIFICATION === 'true',
    timestamp: new Date().toISOString()
  })
})

export default router
