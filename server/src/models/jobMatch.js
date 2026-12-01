
import mongoose from 'mongoose'

const jobMatchSchema = new mongoose.Schema({
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  matchScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  matchedSkills: [String],
  missingSkills: [String],
  relevantExperience: String,
  explanation: String,
  recommendations: [String]
}, { timestamps: true })

jobMatchSchema.index(
  { candidate: 1, job: 1 },
  { unique: true }
)

const JobMatch = mongoose.model('JobMatch', jobMatchSchema)

export default JobMatch
