import mongoose from 'mongoose'

const prepQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    sampleAnswer: { type: String, required: true },
    explanation: { type: String, default: '' }
  },
  { _id: false }
)

const interviewPrepSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    topic: {
      type: String,
      required: true,
      trim: true
    },
    skillsUsed: {
      type: [String],
      default: []
    },
    questions: {
      type: [prepQuestionSchema],
      default: []
    },
    userAnswers: {
      type: [Number],
      default: []
    },
    score: {
      type: Number,
      default: null
    },
    saved: {
      type: Boolean,
      default: false,
      index: true
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  },
  { timestamps: true }
)

// Auto-delete unsaved practice sessions after 24 hours to save database storage
interviewPrepSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const InterviewPrep = mongoose.model('InterviewPrep', interviewPrepSchema)

export default InterviewPrep
