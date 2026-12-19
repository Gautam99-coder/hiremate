
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'

import User from '../models/user.js'
import cloudinary from '../config/cloudinary.js'
import { verifyGoogleIdToken } from '../services/googleTokenService.js'
import { getEmailProvider } from '../config/email.js'

const configuredSameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase()
const sameSite = ['lax', 'strict', 'none'].includes(configuredSameSite)
  ? configuredSameSite
  : 'lax'
const secureCookie = process.env.NODE_ENV === 'production' || sameSite === 'none'

const cookieOptions = {
  httpOnly: true,
  secure: secureCookie,
  sameSite,
  path: '/',
  maxAge: 7 * 24 * 60 * 60 * 1000
}

const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured')
  }

  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      authVersion: user.authVersion || 0
    },
    process.env.JWT_SECRET,
    {
      expiresIn: '7d'
    }
  )
}

const safeUser = (user) => {
  const data = user.toObject()
  for (const field of ['password', 'avatarPublicId', 'googleId', 'authVersion', 'passwordResetTokenHash', 'passwordResetExpiresAt', 'emailVerificationTokenHash', 'emailVerificationExpiresAt']) delete data[field]
  return data
}

// REGISTER
export const register = async (req, res, next) => {
  try {
    const { name, password, role } = req.body
    const email = req.body.email.trim().toLowerCase()

    const existingUser = await User.findOne({ email })

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      })
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const skipVerification = process.env.SKIP_EMAIL_VERIFICATION === 'true'
    const emailConfigured = Boolean(getEmailProvider() && process.env.CLIENT_URL?.trim())
    if (!skipVerification && !emailConfigured) return res.status(503).json({ success: false, message: 'Email verification is not configured. Please try again later.' })

    const verificationToken = skipVerification ? null : crypto.randomBytes(32).toString('hex')
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
      emailVerified: skipVerification,
      ...(verificationToken ? {
        emailVerificationTokenHash: crypto.createHash('sha256').update(verificationToken).digest('hex'),
        emailVerificationExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      } : {})
    })

    if (skipVerification) {
      return res.status(201).json({
        success: true,
        verified: true,
        message: 'Account created. You can sign in now.'
      })
    }

    const clientUrl = process.env.CLIENT_URL.split(',')[0].trim()
    const verificationUrl = `${clientUrl.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(verificationToken)}`
    try {
      const { sendEmail } = await import('../services/emailService.js')
      await sendEmail({ to: user.email, subject: 'Verify your HireMate email', html: `<p>Verify your email address to activate your HireMate account:</p><p><a href="${verificationUrl}">Verify email</a></p><p>This link expires in 24 hours.</p>` })
    } catch (emailError) {
      await User.deleteOne({ _id: user._id })
      console.error('Verification email delivery failed:', emailError.message)
      return res.status(503).json({ success: false, message: 'We could not send the verification email. Please try registering again later.' })
    }

    return res.status(201).json({
      success: true,
      message: 'Account created. Check your email for a verification link before signing in.'
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered'
      })
    }

    next(error)
  }
}

// LOGIN
export const login = async (req, res, next) => {
  try {
    const { password } = req.body
    const email = req.body.email.trim().toLowerCase()

    const user = await User.findOne({ email }).select('+password')

    if (!user || !user.isActive || !user.password) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    const isPasswordValid = await bcrypt.compare(
      password,
      user.password
    )

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      })
    }

    if (!user.emailVerified) return res.status(403).json({ success: false, code: 'EMAIL_NOT_VERIFIED', message: 'Verify your email before signing in.' })

    const token = createToken(user)

    res.cookie('token', token, cookieOptions)

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: safeUser(user)
    })
  } catch (error) {
    next(error)
  }
}

// LOGOUT
export const logout = (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: secureCookie,
    sameSite,
    path: '/'
  })

  return res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  })
}

// CURRENT USER
export const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user
  })
}

export const updateMe = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter' && ['companyName', 'companyWebsite', 'companyDescription'].some(field => field in req.body)) {
      return res.status(400).json({ success: false, message: 'Company profile fields are only available to recruiters' })
    }
    Object.assign(req.user, req.body)
    await req.user.save()
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: safeUser(req.user)
    })
  } catch (error) {
    next(error)
  }
}

export const requestPasswordReset = async (req, res, next) => {
  try {
    const emailConfigured = Boolean(getEmailProvider() && process.env.CLIENT_URL?.trim())
    if (!emailConfigured) return res.status(503).json({ success: false, message: 'Password recovery email is not configured' })
    const email = req.body.email.trim().toLowerCase()
    const user = await User.findOne({ email })
    if (user) {
      const token = crypto.randomBytes(32).toString('hex')
      user.passwordResetTokenHash = crypto.createHash('sha256').update(token).digest('hex')
      user.passwordResetExpiresAt = new Date(Date.now() + 30 * 60 * 1000)
      await user.save()
      const { sendEmail } = await import('../services/emailService.js')
      const clientUrl = process.env.CLIENT_URL?.split(',')[0]?.trim()
      if (!clientUrl) throw new Error('CLIENT_URL is not configured for password reset email')
      const resetUrl = `${clientUrl.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(token)}`
      try {
        await sendEmail({ to: user.email, subject: 'Reset your HireMate password', html: `<p>Use this link within 30 minutes to reset your password:</p><p><a href="${resetUrl}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>` })
      } catch (emailError) {
        console.error('Password reset email delivery failed:', emailError.message)
      }
    }
    return res.json({ success: true, message: 'If an account matches that email, reset instructions will be sent if email delivery is available.' })
  } catch (error) { next(error) }
}

export const verifyEmail = async (req, res, next) => {
  try {
    const tokenHash = crypto.createHash('sha256').update(req.body.token).digest('hex')
    const user = await User.findOneAndUpdate(
      { emailVerificationTokenHash: tokenHash, emailVerificationExpiresAt: { $gt: new Date() }, emailVerified: false },
      { $set: { emailVerified: true, emailVerificationTokenHash: null, emailVerificationExpiresAt: null } },
      { new: true }
    )
    if (!user) return res.status(400).json({ success: false, message: 'Verification link is invalid, expired, or already used.' })
    return res.json({ success: true, message: 'Email verified. You can now sign in.' })
  } catch (error) { next(error) }
}

export const resendVerification = async (req, res, next) => {
  try {
    const email = req.body.email.trim().toLowerCase()
    const user = await User.findOne({ email, emailVerified: false })
    if (user) {
      const token = crypto.randomBytes(32).toString('hex')
      user.emailVerificationTokenHash = crypto.createHash('sha256').update(token).digest('hex')
      user.emailVerificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)
      await user.save()
      const clientUrl = process.env.CLIENT_URL?.split(',')[0]?.trim()
      if (clientUrl && getEmailProvider()) {
        const { sendEmail } = await import('../services/emailService.js')
        await sendEmail({ to: user.email, subject: 'Verify your HireMate email', html: `<p><a href="${clientUrl.replace(/\/$/, '')}/verify-email?token=${encodeURIComponent(token)}">Verify your email</a></p><p>This link expires in 24 hours.</p>` })
      }
    }
    return res.json({ success: true, message: 'If an unverified account matches that email, a verification link will be sent.' })
  } catch (error) { next(error) }
}

export const resetPassword = async (req, res, next) => {
  try {
    const tokenHash = crypto.createHash('sha256').update(req.body.token).digest('hex')
    const password = await bcrypt.hash(req.body.password, 12)
    const user = await User.findOneAndUpdate(
      { passwordResetTokenHash: tokenHash, passwordResetExpiresAt: { $gt: new Date() } },
      { $set: { password, authProvider: 'local', passwordResetTokenHash: null, passwordResetExpiresAt: null }, $inc: { authVersion: 1 } },
      { new: true, runValidators: true }
    )
    if (!user) return res.status(400).json({ success: false, message: 'Reset link is invalid or expired. Request a new one.' })
    return res.json({ success: true, message: 'Password reset successfully. Sign in with your new password.' })
  } catch (error) { next(error) }
}

export const changePassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('+password')
    if (!user.password || !(await bcrypt.compare(req.body.currentPassword, user.password))) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect' })
    }
    user.password = await bcrypt.hash(req.body.password, 12)
    user.authVersion = (user.authVersion || 0) + 1
    await user.save()
    res.clearCookie('token', { httpOnly: true, secure: secureCookie, sameSite, path: '/' })
    return res.json({ success: true, message: 'Password changed. Please sign in again.' })
  } catch (error) { next(error) }
}

export const uploadAvatar = async (req, res, next) => {
  let uploadedPublicId
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Choose a JPG, PNG, or WebP image' })
    const signatures = {
      'image/jpeg': req.file.buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
      'image/png': req.file.buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
      'image/webp': req.file.buffer.subarray(0, 4).toString() === 'RIFF' && req.file.buffer.subarray(8, 12).toString() === 'WEBP'
    }
    if (!signatures[req.file.mimetype]) return res.status(400).json({ success: false, message: 'Image content does not match its file type' })
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ success: false, message: 'Avatar storage is not configured' })
    }
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({ folder: 'hiremate/avatars', resource_type: 'image', transformation: [{ width: 512, height: 512, crop: 'limit' }] }, (error, result) => error ? reject(error) : resolve(result))
      stream.end(req.file.buffer)
    })
    uploadedPublicId = uploadResult.public_id
    const user = await User.findById(req.user._id).select('+avatarPublicId')
    const previousPublicId = user.avatarPublicId
    user.avatar = uploadResult.secure_url
    user.avatarPublicId = uploadResult.public_id
    await user.save()
    uploadedPublicId = null
    if (previousPublicId) {
      try { await cloudinary.uploader.destroy(previousPublicId, { resource_type: 'image' }) }
      catch (error) { console.error('Previous avatar cleanup failed:', error.message) }
    }
    return res.json({ success: true, user: safeUser(user) })
  } catch (error) {
    if (uploadedPublicId) {
      try { await cloudinary.uploader.destroy(uploadedPublicId, { resource_type: 'image' }) }
      catch (cleanupError) { console.error('Avatar cleanup failed:', cleanupError.message) }
    }
    next(error)
  }
}

export const requestRecruiterVerification = async (req, res, next) => {
  try {
    if (req.user.role !== 'recruiter') return res.status(403).json({ success: false, message: 'Recruiter account required' })
    if (!req.user.companyName?.trim() || !req.user.companyWebsite?.trim()) {
      return res.status(400).json({ success: false, message: 'Add your company name and website before requesting verification' })
    }
    req.user.recruiterVerification = 'pending'
    req.user.recruiterVerificationNote = ''
    await req.user.save()
    res.json({ success: true, user: safeUser(req.user) })
  } catch (error) { next(error) }
}

export const googleSignIn = async (req, res, next) => {
  try {
    const clientId = process.env.GOOGLE_CLIENT_ID
    if (!clientId) return res.status(503).json({ success: false, message: 'Google sign-in is not configured' })
    let claims
    try { claims = await verifyGoogleIdToken(req.body.credential, clientId) }
    catch (verificationError) {
      console.error('Google credential verification unavailable:', verificationError.message)
      return res.status(503).json({ success: false, message: 'Google sign-in is temporarily unavailable' })
    }
    if (!claims) return res.status(401).json({ success: false, message: 'Google credential could not be verified' })
    let user = await User.findOne({ googleId: claims.sub })
    if (!user) {
      const email = claims.email.trim().toLowerCase()
      const existing = await User.findOne({ email })
      if (existing) return res.status(409).json({ success: false, message: 'This email already has an account. Sign in with its existing method first.' })
      const role = req.body.role || 'candidate'
      if (!['candidate', 'recruiter'].includes(role)) return res.status(400).json({ success: false, message: 'Invalid account role' })
      user = await User.create({ name: claims.name?.slice(0, 80) || email.split('@')[0], email, role, authProvider: 'google', googleId: claims.sub, emailVerified: true })
    }
    if (!user.isActive) return res.status(401).json({ success: false, message: 'User account is unavailable' })
    res.cookie('token', createToken(user), cookieOptions)
    return res.json({ success: true, user: safeUser(user) })
  } catch (error) { next(error) }
}
