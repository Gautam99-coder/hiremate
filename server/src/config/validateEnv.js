export const validateServerConfig = (env = process.env) => {
  const errors = []
  const warnings = []

  if (!env.MONGODB_URI?.trim()) errors.push('MONGODB_URI is required')
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32 || /replace-with|change-me|example-secret/i.test(env.JWT_SECRET)) errors.push('JWT_SECRET must be a private secret with at least 32 characters')

  const clientOrigins = (env.CLIENT_URL || '').split(',').map(value => value.trim()).filter(Boolean)
  if (env.NODE_ENV === 'production') {
    if (!clientOrigins.length) errors.push('CLIENT_URL must contain at least one production client origin')
    for (const origin of clientOrigins) {
      let parsed
      try { parsed = new URL(origin) } catch { errors.push('Production CLIENT_URL entries must be valid origins'); continue }
      if (parsed.protocol !== 'https:') errors.push('Production CLIENT_URL origins must use HTTPS')
      if (['localhost', '127.0.0.1', '::1'].includes(parsed.hostname.toLowerCase().replace(/^\[|\]$/g, ''))) errors.push('Production CLIENT_URL cannot use localhost')
      if (parsed.origin !== origin.replace(/\/$/, '')) errors.push('Production CLIENT_URL entries must not include a path, query, or fragment')
    }
  }

  const smtpConfigured = ['EMAIL_HOST', 'EMAIL_USER', 'EMAIL_PASS', 'EMAIL_FROM'].every(key => env[key]?.trim())
  const apiEmailConfigured = Boolean((env.RESEND_API_KEY?.trim() || env.BREVO_API_KEY?.trim()) && env.EMAIL_FROM?.trim())
  if (!smtpConfigured && !apiEmailConfigured) warnings.push('Password-based registration, email verification, and password recovery require RESEND_API_KEY / BREVO_API_KEY (recommended for Render) or SMTP settings and CLIENT_URL to be configured')
  const cloudinaryConfigured = ['CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET'].every(key => env[key]?.trim())
  if (!cloudinaryConfigured) warnings.push('Resume and avatar uploads are disabled until Cloudinary is configured')
  if (!env.GROQ_API_KEY?.trim()) warnings.push('AI-assisted features are disabled until GROQ_API_KEY is configured')
  if (!env.GOOGLE_CLIENT_ID?.trim()) warnings.push('Google sign-in is disabled until GOOGLE_CLIENT_ID is configured')

  if (errors.length) {
    const error = new Error(`Invalid server configuration: ${errors.join('; ')}`)
    error.name = 'ConfigurationError'
    throw error
  }

  return warnings
}
