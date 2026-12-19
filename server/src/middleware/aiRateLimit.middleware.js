import rateLimit from 'express-rate-limit'

const aiRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { success: false, message: 'AI request limit reached. Try again later.' }
})

export default aiRateLimit
