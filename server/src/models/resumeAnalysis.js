import mongoose from 'mongoose'

const resumeAnalysisSchema = new mongoose.Schema({
  resume: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Resume',
    required: true,
    unique: true
  },
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  overallScore: {
    type: Number,
    required: true,
    min: 0,
    max: 100
  },
  summary: {
    type: String,
    required: true
  },
  skills: {
    technical: [String],
    soft: [String]
  },
  experienceSummary: {
    type: String,
    default: ''
  },
  education: [String],
  strengths: [String],
  improvements: [String],
  recommendedRoles: [String]
}, { timestamps: true })

const ResumeAnalysis = mongoose.model(
  'ResumeAnalysis',
  resumeAnalysisSchema
)

export default ResumeAnalysis