import mongoose from 'mongoose'

const RETENTION_SECONDS = 30 * 24 * 60 * 60

const loginAuditLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 254,
    },
    fullName: {
      type: String,
      trim: true,
      maxlength: 120,
    },
    outcome: {
      type: String,
      enum: ['success', 'failure'],
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
)

loginAuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: RETENTION_SECONDS })

export const LoginAuditLog = mongoose.model('LoginAuditLog', loginAuditLogSchema)
