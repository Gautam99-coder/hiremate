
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

const Application = mongoose.model(
  'Application',
  applicationSchema
)

export default Application
