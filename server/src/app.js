
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rateLimit from 'express-rate-limit'

import healthRoutes from './routes/health.routes.js'
import authRoutes from './routes/auth.routes.js'
import jobRoutes from './routes/job.routes.js'
import applicationRoutes from './routes/application.routes.js'
import resumeRoutes from './routes/resume.routes.js'
import resumeAnalysisRoutes from './routes/resumeAnalysis.routes.js'
import jobMatchRoutes from './routes/jobMatch.routes.js'
import interviewRoutes from './routes/interview.routes.js'
import interviewScheduleRoutes from './routes/interviewSchedule.routes.js'
import adminRoutes from './routes/admin.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import chatRoutes from './routes/chat.routes.js'
import interviewPrepRoutes from './routes/interviewPrep.routes.js'


const app = express()
app.set('trust proxy', 1)
app.use(helmet())

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',').map(origin => origin.trim()).filter(Boolean)

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
    return callback(Object.assign(new Error('Origin is not allowed by CORS'), { status: 403 }))
  },
  credentials: true
}))

app.use(express.json({ limit: '1mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: 'draft-8',
  legacyHeaders: false
}))

app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to HireMate API'
  })
})

app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/jobs', jobRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/resumes', resumeRoutes)
app.use('/api/resume-analysis', resumeAnalysisRoutes)
app.use('/api/job-matches', jobMatchRoutes)
app.use('/api/interviews', interviewRoutes)
app.use('/api/interview-schedules', interviewScheduleRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/chat', chatRoutes)
app.use('/api/interview-prep', interviewPrepRoutes)

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found'
  })
})

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  const status = error.code === 'LIMIT_FILE_SIZE'
    ? 413
    : error.code === 'LIMIT_UNEXPECTED_FILE'
      ? 400
      : error.statusCode || error.status || 500
  if (status >= 500) console.error('Request failed:', error.message)
  return res.status(status).json({
    success: false,
    message: status === 413
      ? 'Uploaded file exceeds the allowed size limit'
      : status >= 500 ? 'Internal server error' : error.message
  })
})

export default app
