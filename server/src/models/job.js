
import mongoose from 'mongoose'

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    companyName: {
      type: String,
      required: true,
      trim: true
    },

    location: {
      type: String,
      required: true,
      trim: true
    },

    employmentType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      required: true
    },

    workplace: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      default: 'On-site'
    },

    description: {
      type: String,
      required: true
    },

    requirements: {
      type: [String],
      default: []
    },

    skills: {
      type: [String],
      default: []
    },

    salaryMin: {
      type: Number,
      default: null
    },

    salaryMax: {
      type: Number,
      default: null
    },

    status: {
      type: String,
      enum: ['draft', 'published', 'closed'],
      default: 'published'
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
)

jobSchema.index({ status: 1, createdAt: -1 })
jobSchema.index({ createdBy: 1, createdAt: -1 })
jobSchema.index({ title: 'text', companyName: 'text', skills: 'text' })

const Job = mongoose.model('Job', jobSchema)

export default Job
