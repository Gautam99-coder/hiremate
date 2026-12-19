import mongoose from 'mongoose'

const interviewScheduleSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true
    },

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

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    scheduledAt: {
      type: Date,
      required: true
    },

    timeZone: {
      type: String,
      trim: true,
      default: 'UTC'
    },

    durationMinutes: {
      type: Number,
      min: 15,
      max: 240,
      default: 30
    },

    mode: {
      type: String,
      enum: ['online', 'in-person'],
      required: true
    },

    meetingLink: {
      type: String,
      trim: true,
      default: ''
    },

    location: {
      type: String,
      trim: true,
      default: ''
    },

    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled'
    },

    reminders: {
      twentyFourHourSentAt: { type: Date, default: null },
      oneHourSentAt: { type: Date, default: null },
      twentyFourHourClaimedUntil: { type: Date, default: null },
      oneHourClaimedUntil: { type: Date, default: null },
      twentyFourHourNextAttemptAt: { type: Date, default: null },
      oneHourNextAttemptAt: { type: Date, default: null },
      twentyFourHourClaimToken: { type: String, default: null },
      oneHourClaimToken: { type: String, default: null }
    },


    feedback: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: ''
    },

    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null
    }
  },
  {
    timestamps: true
  }
)

interviewScheduleSchema.index({ recruiter: 1, scheduledAt: 1 })
interviewScheduleSchema.index({ candidate: 1, scheduledAt: 1 })
interviewScheduleSchema.index({ application: 1 })

const InterviewSchedule = mongoose.model(
  'InterviewSchedule',
  interviewScheduleSchema
)

export default InterviewSchedule
