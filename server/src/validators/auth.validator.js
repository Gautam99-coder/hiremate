
import { z } from 'zod'

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),

  email: z.string().trim().email().max(254),

  password: z.string().min(8).max(72),

  role: z.enum(['candidate', 'recruiter'])
})

export const loginSchema = z.object({
  email: z.string().trim().email(),

  password: z.string().min(1).max(72)
})

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  headline: z.string().trim().max(120).optional(),
  skills: z.array(z.string().trim().min(1).max(40)).max(50).optional(),
  companyName: z.string().trim().max(120).optional(),
  companyWebsite: z.string().trim().max(200).refine(value => value === '' || URL.canParse(value), 'Company website must be a valid URL').optional(),
  companyDescription: z.string().trim().max(2000).optional()
}).strict().refine(data => Object.keys(data).length > 0, 'Provide at least one profile field to update')

export const forgotPasswordSchema = z.object({ email: z.string().trim().email().max(254) })
export const verifyEmailSchema = z.object({ token: z.string().min(32).max(200) })
export const resendVerificationSchema = z.object({ email: z.string().trim().email().max(254) })
export const resetPasswordSchema = z.object({ token: z.string().min(32).max(200), password: z.string().min(8).max(72) })
export const changePasswordSchema = z.object({ currentPassword: z.string().min(1).max(72), password: z.string().min(8).max(72) }).refine(value => value.currentPassword !== value.password, 'Choose a different password')
export const googleSignInSchema = z.object({ credential: z.string().min(20).max(5000), role: z.enum(['candidate', 'recruiter']).optional() })
