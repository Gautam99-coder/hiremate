
import mongoose from 'mongoose'

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true
    },

    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', default: null },

    resumeUrl: {
      type: String,
      trim: true,
      default: ''
    },

    coverLetter: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: ''
    },

    status: {
      type: String,
      enum: [
        'applied',
        'reviewing',
        'shortlisted',
        'rejected',
        'hired'
      ],
      default: 'applied'
    }
  },
  {
    timestamps: true
  }
)

// One candidate can apply only once to a particular job
applicationSchema.index(
  { job: 1, candidate: 1 },
  { unique: true }
)
applicationSchema.index({ candidate: 1, createdAt: -1 })
applicationSchema.index({ job: 1, createdAt: -1 })

const Application = mongoose.model(
  'Application',
  applicationSchema
)

export default Application
