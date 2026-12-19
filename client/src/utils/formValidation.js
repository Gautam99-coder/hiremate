const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const validateEmail = (value) => {
  const trimmed = (value || '').trim()
  if (!trimmed) return 'Email address is required.'
  if (!EMAIL_PATTERN.test(trimmed)) return 'Please enter a valid email address.'
  return ''
}

export const validatePassword = (value, { min = 8, max = 72 } = {}) => {
  const raw = value || ''
  if (!raw) return 'Password is required.'
  if (raw.length < min) return `Password must be at least ${min} characters.`
  if (raw.length > max) return `Password must be ${max} characters or fewer.`
  return ''
}

export const validateFullName = (value) => {
  const trimmed = (value || '').trim()
  if (!trimmed) return 'Full name is required.'
  if (trimmed.length < 2) return 'Name must be at least 2 characters.'
  if (trimmed.length > 80) return 'Name must be 80 characters or fewer.'
  return ''
}
