
import dotenv from 'dotenv'
import dns from 'node:dns'
dotenv.config()
dns.setServers(['1.1.1.1','8.8.8.8'])
// Import modules after loading environment variables
const { default: app } = await import('./app.js')
const { default: connectDB } = await import('./config/db.js')
const { verifyEmailConnection } = await import('./config/email.js')
const { validateServerConfig } = await import('./config/validateEnv.js')
const { startInterviewReminderJob } =
  await import('./jobs/interviewRemenderJob.js')

const PORT = process.env.PORT || 5000

const startServer = async () => {
  try {
    const configurationWarnings = validateServerConfig()
    for (const warning of configurationWarnings) console.warn(warning)
    await connectDB()

    if (process.env.EMAIL_HOST && process.env.EMAIL_FROM) {
      await verifyEmailConnection()
    } else {
      console.warn('Email notifications disabled: SMTP configuration is incomplete')
    }

    startInterviewReminderJob()

    app.listen(PORT, () => {
      console.log(`HireMate API running on port ${PORT}`)
    })

  } catch (error) {
    console.error('Server startup failed:', error.message)
    process.exit(1)
  }
}

startServer()
