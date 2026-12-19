
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },

    password: {
      type: String,
      required() { return this.authProvider === 'local' },
      minlength: 8,
      select: false
    },

    authProvider: { type: String, enum: ['local', 'google'], default: 'local' },
    emailVerified: { type: Boolean, default: true },
    emailVerificationTokenHash: { type: String, select: false },
    emailVerificationExpiresAt: { type: Date, select: false },
    googleId: { type: String, unique: true, sparse: true, select: false },
    authVersion: { type: Number, default: 0 },
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpiresAt: { type: Date, select: false },

    role: {
      type: String,
      enum: ['candidate', 'recruiter', 'admin'],
      default: 'candidate'
    },

    avatar: {
      type: String,
      default: ''
    },
    avatarPublicId: { type: String, select: false, default: '' },

    headline: {
      type: String,
      default: ''
    },

    skills: {
      type: [String],
      default: []
    },

    companyName: { type: String, trim: true, maxlength: 120, default: '' },
    companyWebsite: { type: String, trim: true, maxlength: 200, default: '' },
    companyDescription: { type: String, trim: true, maxlength: 2000, default: '' },
    recruiterVerification: { type: String, enum: ['unsubmitted', 'pending', 'verified', 'rejected'], default: 'unsubmitted' },
    recruiterVerificationNote: { type: String, trim: true, maxlength: 500, default: '' },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
)

const User = mongoose.model('User', userSchema)

export default User
