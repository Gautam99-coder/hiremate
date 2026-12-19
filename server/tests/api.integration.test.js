import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest'
import request from 'supertest'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import crypto from 'node:crypto'

const configuredTestUri = process.env.MONGODB_TEST_URI
let testUri = configuredTestUri
const isTestDatabase = value => {
  if (!value) return false
  try {
    const uri = new URL(value)
    const dbName = decodeURIComponent(uri.pathname.slice(1).split('/')[0] || '')
    const localHost = ['localhost', '127.0.0.1', '[::1]'].includes(uri.hostname)
    return localHost && (dbName === 'hiremate_test' || dbName.endsWith('_test'))
  } catch {
    return false
  }
}

if (configuredTestUri && !isTestDatabase(configuredTestUri)) {
  throw new Error('Refusing to run API tests: MONGODB_TEST_URI must point to localhost and name hiremate_test or another *_test database')
}
if (configuredTestUri && process.env.MONGODB_URI && configuredTestUri === process.env.MONGODB_URI) {
  throw new Error('Refusing to run API tests: MONGODB_TEST_URI must not equal MONGODB_URI')
}

describe.skipIf(!isTestDatabase(configuredTestUri))('API workflows with an isolated MongoDB test database', () => {
  let app
  let User
  let Application
  let Notification
  let Resume

  beforeAll(async () => {
    process.env.JWT_SECRET = 'hiremate-automated-test-secret-only'
    process.env.NODE_ENV = 'test'
    process.env.CLIENT_URL = 'http://localhost:5173'
    process.env.GROQ_API_KEY = ''
    process.env.CLOUDINARY_CLOUD_NAME = ''
    process.env.CLOUDINARY_API_KEY = ''
    process.env.CLOUDINARY_API_SECRET = ''
    await mongoose.connect(testUri)
    await mongoose.connection.dropDatabase()
    ;({ default: app } = await import('../src/app.js'))
    ;({ default: User } = await import('../src/models/user.js'))
    ;({ default: Application } = await import('../src/models/application.js'))
    ;({ default: Notification } = await import('../src/models/notification.js'))
    ;({ default: Resume } = await import('../src/models/resume.js'))
    await Application.syncIndexes()
  }, 30000)

  beforeEach(async () => {
    for (const collection of Object.values(mongoose.connection.collections)) {
      await collection.deleteMany({})
    }
  })

  afterAll(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase()
      await mongoose.disconnect()
    }
  })

  it('covers registration, authentication, role gates, jobs, applications, interviews and admin moderation', async () => {
    const candidate = request.agent(app)
    const recruiter = request.agent(app)
    const otherRecruiter = request.agent(app)
    const admin = request.agent(app)

    const invalidLogin = await request(app).post('/api/auth/login').send({ email: 'missing@example.test', password: 'invalid-password' })
    expect(invalidLogin.status).toBe(401)

    const publicAdminSignup = await request(app).post('/api/auth/register').send({ name: 'Blocked Admin', email: 'blocked@example.test', password: 'test-password-123', role: 'admin' })
    expect(publicAdminSignup.status).toBe(400)

    const candidateRegistration = await candidate.post('/api/auth/register').send({ name: 'Test Candidate', email: 'candidate@example.test', password: 'candidate-password', role: 'candidate' })
    expect(candidateRegistration.status).toBe(201)
    expect(candidateRegistration.body.user).not.toHaveProperty('password')
    expect(candidateRegistration.headers['set-cookie']?.[0]).toContain('HttpOnly')
    expect((await candidate.get('/api/auth/me')).status).toBe(200)
    const profileUpdate = await candidate.patch('/api/auth/me').send({ headline: 'Full-stack developer', skills: ['React', 'Node.js'] })
    expect(profileUpdate.status).toBe(200)
    expect(profileUpdate.body.user.skills).toEqual(['React', 'Node.js'])
    expect((await candidate.patch('/api/auth/me').send({ role: 'admin' })).status).toBe(400)

    expect((await candidate.post('/api/jobs').send({})).status).toBe(403)
    expect((await candidate.get('/api/admin/users')).status).toBe(403)

    expect((await recruiter.post('/api/auth/register').send({ name: 'Owner Recruiter', email: 'recruiter@example.test', password: 'recruiter-password', role: 'recruiter' })).status).toBe(201)
    expect((await otherRecruiter.post('/api/auth/register').send({ name: 'Other Recruiter', email: 'other@example.test', password: 'other-password-123', role: 'recruiter' })).status).toBe(201)

    const jobResponse = await recruiter.post('/api/jobs').send({
      title: 'Platform Engineer', companyName: 'Test Company', location: 'Remote',
      employmentType: 'Full-time', workplace: 'Remote',
      description: 'Build reliable software platforms for our product teams.',
      requirements: ['Node.js experience'], skills: ['Node.js'], status: 'published'
    })
    expect(jobResponse.status).toBe(201)
    const jobId = jobResponse.body.job._id
    expect((await recruiter.patch(`/api/jobs/${jobId}`).send({ workplace: 'Hybrid' })).status).toBe(200)
    expect((await otherRecruiter.patch(`/api/jobs/${jobId}`).send({ title: 'Changed by another recruiter' })).status).toBe(404)
    expect((await request(app).get('/api/jobs')).body.jobs.some(job => job._id === jobId)).toBe(true)

    const storedResume = await Resume.create({ candidate: candidateRegistration.body.user._id, publicId: 'hiremate/resumes/test-private-resume', originalName: 'candidate.pdf', format: 'pdf', bytes: 100, extractedText: 'Candidate resume text' })
    const resumeList = await candidate.get('/api/resumes/mine')
    expect(resumeList.status).toBe(200)
    expect(resumeList.body.resumes[0]).not.toHaveProperty('publicId')
    const applicationResponse = await candidate.post('/api/applications').send({ jobId, resumeId: storedResume._id.toString(), coverLetter: 'I would like to apply.' })
    expect(applicationResponse.status).toBe(201)
    const applicationId = applicationResponse.body.application._id
    expect((await recruiter.get(`/api/applications/${applicationId}/resume`)).status).toBe(503)
    expect((await otherRecruiter.get(`/api/applications/${applicationId}/resume`)).status).toBe(403)
    expect((await candidate.get(`/api/applications/${applicationId}/resume`)).status).toBe(403)
    const candidateNotifications = await candidate.get('/api/notifications')
    expect(candidateNotifications.status).toBe(200)
    expect(candidateNotifications.body.unreadCount).toBeGreaterThanOrEqual(1)
    expect(candidateNotifications.body.notifications.some(item => item.type === 'application')).toBe(true)
    expect((await candidate.patch('/api/notifications/read-all')).body.modifiedCount).toBeGreaterThanOrEqual(1)
    const candidateNotice = await Notification.findOne({ recipient: candidateRegistration.body.user._id })
    expect((await candidate.delete(`/api/notifications/${candidateNotice._id}`)).status).toBe(200)
    expect((await candidate.post('/api/applications').send({ jobId })).status).toBe(409)
    expect((await otherRecruiter.get('/api/applications/recruiter')).body.total).toBe(0)
    expect((await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: 'shortlisted' })).status).toBe(200)
    expect((await recruiter.patch(`/api/applications/${applicationId}/status`).send({ status: 'selected' })).status).toBe(400)
    expect((await candidate.get('/api/applications/mine')).body.applications[0].status).toBe('shortlisted')

    const scheduledAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString()
    const interviewResponse = await recruiter.post('/api/interview-schedules').send({ applicationId, scheduledAt, timeZone: 'America/New_York', mode: 'online', meetingLink: 'https://meet.example.test/room', durationMinutes: 30 })
    expect(interviewResponse.status).toBe(201)
    expect(interviewResponse.body.interview.timeZone).toBe('America/New_York')
    const interviewId = interviewResponse.body.interview._id
    expect((await candidate.get('/api/notifications')).body.notifications.some(item => item.type === 'interview')).toBe(true)
    expect((await candidate.get('/api/interview-schedules/mine')).body.interviews).toHaveLength(1)
    expect((await otherRecruiter.patch(`/api/interview-schedules/${interviewId}`).send({ status: 'cancelled' })).status).toBe(404)

    const password = await bcrypt.hash('admin-password', 10)
    const adminRecord = await User.create({ name: 'Test Admin', email: 'admin@example.test', password, role: 'admin' })
    expect(adminRecord.isActive).toBe(true)
    expect((await admin.post('/api/auth/login').send({ email: 'admin@example.test', password: 'admin-password' })).status).toBe(200)
    expect((await admin.get('/api/admin/overview')).status).toBe(200)
    expect((await admin.get('/api/admin/users').query({ role: 'candidate' })).body.users).toHaveLength(1)
    await recruiter.patch('/api/auth/me').send({ companyName: 'Test Company', companyWebsite: 'https://example.test' })
    expect((await recruiter.post('/api/auth/recruiter-verification')).status).toBe(200)
    expect((await admin.get('/api/admin/users').query({ role: 'recruiter' })).body.users.find(user => user._id === jobResponse.body.job.createdBy).recruiterVerification).toBe('pending')
    expect((await admin.patch(`/api/admin/users/${jobResponse.body.job.createdBy}/verification`).send({ status: 'verified' })).status).toBe(200)
    expect((await recruiter.get('/api/admin/overview')).status).toBe(403)
    expect((await admin.patch(`/api/admin/users/${candidateRegistration.body.user._id}/active`).send({ isActive: false })).status).toBe(200)
    expect((await candidate.get('/api/applications/mine')).status).toBe(401)
    expect((await admin.patch(`/api/admin/users/${candidateRegistration.body.user._id}/active`).send({ isActive: true })).status).toBe(200)
    expect((await admin.patch(`/api/admin/jobs/${jobId}/status`).send({ status: 'closed' })).status).toBe(200)
    expect((await request(app).get(`/api/jobs/${jobId}`)).status).toBe(404)

    expect((await candidate.get('/api/resume-analysis/mine')).status).toBe(404)
    const resumeUpload = await candidate.post('/api/resumes/upload').attach('resume', Buffer.from('%PDF-1.7\nNot a complete PDF'), { filename: 'resume.pdf', contentType: 'application/pdf' })
    expect(resumeUpload.status).toBe(503)
    expect(resumeUpload.body.message).toContain('storage is not configured')
    const avatarUpload = await candidate.post('/api/auth/avatar').attach('avatar', Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), { filename: 'avatar.png', contentType: 'image/png' })
    expect(avatarUpload.status).toBe(503)
    expect((await admin.patch(`/api/admin/users/${adminRecord._id}/active`).send({ isActive: false })).status).toBe(400)
    expect((await request(app).get('/api/admin/users')).status).toBe(401)

    const rawResetToken = crypto.randomBytes(32).toString('hex')
    await User.updateOne({ email: 'candidate@example.test' }, { $set: {
      passwordResetTokenHash: crypto.createHash('sha256').update(rawResetToken).digest('hex'),
      passwordResetExpiresAt: new Date(Date.now() + 10 * 60 * 1000)
    } })
    expect((await candidate.post('/api/auth/reset-password').send({ token: rawResetToken, password: 'recovered-password' })).status).toBe(200)
    expect((await candidate.post('/api/auth/reset-password').send({ token: rawResetToken, password: 'another-password' })).status).toBe(400)
    expect((await candidate.get('/api/auth/me')).status).toBe(401)
    expect((await request(app).post('/api/auth/login').send({ email: 'candidate@example.test', password: 'candidate-password' })).status).toBe(401)
    expect((await request(app).post('/api/auth/login').send({ email: 'candidate@example.test', password: 'recovered-password' })).status).toBe(200)
  })
})
