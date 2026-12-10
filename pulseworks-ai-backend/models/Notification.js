import mongoose from 'mongoose'

export const NOTIFICATION_TYPES = [
  'task_assigned',
  'task_updated',
  'task_status_changed',
  'deadline_approaching',
  'new_comment',
  'team_member_added',
]

const notificationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    title: { type: String, required: true, maxlength: 160 },
    message: { type: String, required: true, maxlength: 500 },
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    readAt: { type: Date, default: null },
    deduplicationKey: { type: String, unique: true, sparse: true },
  },
  { timestamps: true },
)

notificationSchema.index({ userId: 1, createdAt: -1 })

export const Notification = mongoose.model('Notification', notificationSchema)
