
import { z } from 'zod'

export const applyJobSchema = z.object({
  jobId: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    'Invalid job ID'
  ),

  resumeId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid resume ID').optional(),

  resumeUrl: z.string().trim().url().optional().or(z.literal('')),

  coverLetter: z.string().trim().max(
    2000,
    'Cover letter cannot exceed 2000 characters'
  ).optional()
})

export const updateApplicationStatusSchema = z.object({
  status: z.enum([
    'reviewing',
    'shortlisted',
    'rejected',
    'hired'
  ])
})
