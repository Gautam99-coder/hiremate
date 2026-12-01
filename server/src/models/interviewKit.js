
import mongoose from 'mongoose'

const interviewQuestionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Technical', 'Behavioral'],
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  expectedAnswer: {
    type: String,
    required: true
  },
  evaluationCriteria: {
    type: [String],
    default: []
  }
}, { _id: true })

const interviewKitSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: {
    type: [interviewQuestionSchema],
    default: []
  }
}, { timestamps: true })

interviewKitSchema.index(
  { job: 1, recruiter: 1 },
  { unique: true }
)

const InterviewKit = mongoose.model('InterviewKit', interviewKitSchema)

export default InterviewKit
