
import mongoose from 'mongoose'

const resumeSchema = new mongoose.Schema({
  candidate: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  publicId: {
    type: String,
    required: true
  },
  originalName: {
    type: String,
    required: true
  },
  format: {
    type: String,
    enum: ['pdf', 'docx'],
    required: true
  },
  bytes: {
    type: Number,
    default: 0
  },
  extractedText: {
    type: String,
    required: true
  }
}, { timestamps: true })

const Resume = mongoose.model('Resume', resumeSchema)

export default Resume
