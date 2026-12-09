import mongoose from 'mongoose'

const teamActivitySchema = new mongoose.Schema(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    actorName: { type: String, required: true, maxlength: 120 },
    type: { type: String, required: true, maxlength: 40 },
    message: { type: String, required: true, maxlength: 500 },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
  },
  { timestamps: true },
)

teamActivitySchema.index({ createdAt: -1 })

export const TeamActivity = mongoose.model('TeamActivity', teamActivitySchema)
