import mongoose from 'mongoose'

const taskCommentSchema = new mongoose.Schema(
  {
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task',
      required: true,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    content: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true },
)

taskCommentSchema.index({ taskId: 1, createdAt: 1 })

export const TaskComment = mongoose.model('TaskComment', taskCommentSchema)
