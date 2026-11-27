
import { z } from 'zod'

// ==========================================
// BASE JOB VALIDATION
// ==========================================
const baseJobSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Job title must be at least 3 characters')
    .max(100),

  companyName: z
    .string()
    .trim()
    .min(2, 'Company name is required')
    .max(100),

  location: z
    .string()
    .trim()
    .min(2, 'Location is required'),

  employmentType: z.enum([
    'Full-time',
    'Part-time',
    'Contract',
    'Internship'
  ]),

  workplace: z.enum([
    'On-site',
    'Remote',
    'Hybrid'
  ]).default('On-site'),

  description: z
    .string()
    .trim()
    .min(20, 'Description must be at least 20 characters'),

  requirements: z
    .array(z.string().trim())
    .default([]),

  skills: z
    .array(z.string().trim())
    .default([]),

  salaryMin: z
    .number()
    .nonnegative()
    .nullable()
    .optional(),

  salaryMax: z
    .number()
    .nonnegative()
    .nullable()
    .optional(),

  status: z.enum([
    'draft',
    'published',
    'closed'
  ]).default('published')
})

// ==========================================
// CREATE JOB VALIDATION
// ==========================================
export const jobSchema = baseJobSchema.refine(
  (data) => {
    if (
      data.salaryMin != null &&
      data.salaryMax != null
    ) {
      return data.salaryMax >= data.salaryMin
    }

    return true
  },
  {
    message: 'Maximum salary must be greater than or equal to minimum salary',
    path: ['salaryMax']
  }
)

// ==========================================
// UPDATE JOB VALIDATION
// ==========================================
export const jobUpdateSchema = baseJobSchema
  .partial()
  .refine(
    (data) => {
      if (
        data.salaryMin != null &&
        data.salaryMax != null
      ) {
        return data.salaryMax >= data.salaryMin
      }

      return true
    },
    {
      message: 'Maximum salary must be greater than or equal to minimum salary',
      path: ['salaryMax']
    }
  )
