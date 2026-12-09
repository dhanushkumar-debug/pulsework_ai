import { Notification } from '../models/Notification.js'
import { Task } from '../models/Task.js'
import { TaskComment } from '../models/TaskComment.js'
import { TeamActivity } from '../models/TeamActivity.js'
import { User } from '../models/User.js'

export const WORKSPACE_ROOM = 'workspace:all'

let io

export function setRealtimeServer(server) {
  io = server
}

export function emitWorkspace(event, payload)
 {
  io?.to(WORKSPACE_ROOM).emit(event, payload)
}

export function emitUser(userId, event, payload) {
  io?.to(`user:${userId}`).emit(event, payload)
}

export function emitTaskRoom(taskId, event, payload) {
  io?.to(`task:${taskId}`).emit(event, payload)
}

export function serializeNotification(notification) {
  return {
    id: notification._id.toString(),
    type: notification.type,
    title: notification.title,
    message: notification.message,
    taskId: notification.taskId?.toString() || '',
    readAt: notification.readAt,
    createdAt: notification.createdAt,
  }
}

export function serializeActivity(activity) 
{
  return {
    id: activity._id.toString(),
    actorId: activity.actorId.toString(),
    actorName: activity.actorName,
    type: activity.type,
    message: activity.message,
    taskId: activity.taskId?.toString() || '',
    createdAt: activity.createdAt,
  }
}

export function serializeComment(comment) {
  const author = comment.authorId && typeof comment.authorId === 'object'
    ? comment.authorId
    : null
  return {
    id: comment._id.toString(),
    taskId: comment.taskId.toString(),
    author: {
      id: author?._id?.toString() || comment.authorId.toString(),
      fullName: author?.fullName || comment.authorName || 'Workspace member',
    },
    content: comment.content,
    createdAt: comment.createdAt,
  }
}

export async function createNotification({
  userId,
  type,
  title,
  message,
  taskId,
  deduplicationKey,
}) {
  const notification = await Notification.create({
    userId,
    type,
    title,
    message,
    taskId,
    deduplicationKey,
  })
  const serialized = serializeNotification(notification)
  emitUser(userId.toString(), 'new_notification', serialized)
  return serialized
}

export async function notifyWorkspace({
  type,
  title,
  message,
  taskId,
  excludeUserIds = [],
}) {
  const users = await User.find({ _id: { $nin: excludeUserIds } }).select('_id').lean()
  return Promise.all(
    users.map((user) =>
      createNotification({ userId: user._id, type, title, message, taskId }),
    ),
  )
}

export async function createActivity({ actor, type, message, taskId }) {
  const activity = await TeamActivity.create({
    actorId: actor._id,
    actorName: actor.fullName,
    type,
    message,
    taskId,
  })
  const serialized = serializeActivity(activity)
  emitWorkspace('team_activity', serialized)
  return serialized
}

export async function notifyWorkspaceMemberAdded(user) {
  const message = `${user.fullName} joined the workspace.`
  await createActivity({
    actor: user,
    type: 'team_member_added',
    message,
  })
  const users = await User.find({ _id: { $ne: user._id } }).select('_id').lean()
  return Promise.all(
    users.map((member) =>
      createNotification({
        userId: member._id,
        type: 'team_member_added',
        title: 'New workspace member',
        message,
      }),
    ),
  )
}

export async function saveTaskComment({ taskId, author, content }) {
  const task = await Task.findById(taskId).select('_id title').lean()
  if (!task) {
    const error = new Error('Task not found.')
    error.statusCode = 404
    throw error
  }

  const comment = await TaskComment.create({
    taskId: task._id,
    authorId: author._id,
    content,
  })
  const populated = await TaskComment.findById(comment._id)
    .populate('authorId', 'fullName')
    .lean()
  const serialized = serializeComment(populated)
  emitTaskRoom(taskId, 'new_comment', serialized)

  const message = `${author.fullName} commented on “${task.title}”.`
  await createActivity({
    actor: author,
    type: 'new_comment',
    message,
    taskId: task._id,
  })
  await notifyWorkspace({
    type: 'new_comment',
    title: 'New task comment',
    message,
    taskId: task._id,
    excludeUserIds: [author._id],
  })
  return serialized
}

export function startDeadlineNotifications() {
  async function notifyApproachingDeadlines() {
    const today = new Date().toISOString().slice(0, 10)
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10)
    const tasks = await Task.find({
      dueDate: { $gte: today, $lte: tomorrow },
      status: { $ne: 'Completed' },
      assignedTo: { $type: 'objectId' },
    })
      .select('_id title dueDate assignedTo')
      .lean()

    for (const task of tasks) {
      const deduplicationKey = `deadline:${task._id}:${task.dueDate}`
      const result = await Notification.updateOne(
        { deduplicationKey },
        {
          $setOnInsert: {
            userId: task.assignedTo,
            type: 'deadline_approaching',
            title: 'Task deadline approaching',
            message: `“${task.title}” is due on ${task.dueDate}.`,
            taskId: task._id,
            deduplicationKey,
          },
        },
        { upsert: true },
      )
      if (result.upsertedCount) {
        const notification = await Notification.findOne({ deduplicationKey }).lean()
        if (notification) {
          emitUser(task.assignedTo.toString(), 'new_notification', serializeNotification(notification))
        }
      }
    }
  }

  const run = () => {
    notifyApproachingDeadlines().catch((error) => {
      console.error('Deadline notification error:', error)
    })
  }

  run()
  const timer = setInterval(run, 60 * 60 * 1000)
  timer.unref()
}
