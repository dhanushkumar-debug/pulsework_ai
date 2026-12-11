import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import express from 'express'
import request from 'supertest'
import {
  authorization,
  configureAuthenticatedUsers,
  createQuery,
  IDS,
} from './test-helpers.js'

const Notification = {
  countDocuments: jest.fn(),
  find: jest.fn(),
  findOneAndUpdate: jest.fn(),
}
const TeamActivity = { find: jest.fn() }
const User = { findById: jest.fn() }

jest.unstable_mockModule('../models/Notification.js', () => ({ Notification }))
jest.unstable_mockModule('../models/TeamActivity.js', () => ({ TeamActivity }))
jest.unstable_mockModule('../models/User.js', () => ({ User }))
jest.unstable_mockModule('../services/realtime.js', () => ({
  serializeActivity: (activity) => ({
    id: activity._id.toString(),
    actorId: activity.actorId.toString(),
    actorName: activity.actorName,
    type: activity.type,
    message: activity.message,
    taskId: activity.taskId?.toString() || '',
    createdAt: activity.createdAt,
  }),
  serializeNotification: (notification) => ({
    id: notification._id.toString(),
    type: notification.type,
    title: notification.title,
    message: notification.message,
    taskId: notification.taskId?.toString() || '',
    readAt: notification.readAt,
    createdAt: notification.createdAt,
  }),
}))

const { default: realtimeRoutes } = await import('../routes/realtime.js')
const app = express()
app.use(express.json())
app.use('/api', realtimeRoutes)

describe('notification and team activity routes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    configureAuthenticatedUsers(User)
    Notification.find.mockReturnValue(createQuery([]))
    Notification.countDocuments.mockResolvedValue(0)
    Notification.findOneAndUpdate.mockReturnValue(createQuery(null))
    TeamActivity.find.mockReturnValue(createQuery([]))
  })

  test('requires authentication to list notifications', async () => {
    const response = await request(app).get('/api/notifications')

    expect(response.status).toBe(401)
    expect(Notification.find).not.toHaveBeenCalled()
  })

  test('lists the user’s notifications and unread count', async () => {
    Notification.find.mockReturnValue(createQuery([{
      _id: IDS.notification,
      type: 'task_assigned',
      title: 'New task assigned',
      message: 'A task was assigned to you.',
      taskId: IDS.task,
      readAt: null,
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    }]))
    Notification.countDocuments.mockResolvedValue(1)

    const response = await request(app)
      .get('/api/notifications')
      .set(authorization())

    expect(response.status).toBe(200)
    expect(response.body.unreadCount).toBe(1)
    expect(response.body.notifications[0]).toMatchObject({
      id: IDS.notification,
      type: 'task_assigned',
      taskId: IDS.task,
    })
    expect(Notification.find).toHaveBeenCalledWith({ userId: IDS.employee })
  })

  test('rejects an invalid notification id', async () => {
    const response = await request(app)
      .patch('/api/notifications/not-an-id/read')
      .set(authorization())

    expect(response.status).toBe(400)
    expect(Notification.findOneAndUpdate).not.toHaveBeenCalled()
  })

  test('returns not found when a notification is not owned by the user', async () => {
    const response = await request(app)
      .patch(`/api/notifications/${IDS.notification}/read`)
      .set(authorization())

    expect(response.status).toBe(404)
    expect(Notification.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: IDS.notification, userId: IDS.employee },
      { $set: { readAt: expect.any(Date) } },
      { returnDocument: 'after' },
    )
  })

  test('marks an owned notification as read', async () => {
    Notification.findOneAndUpdate.mockReturnValue(createQuery({
      _id: IDS.notification,
      type: 'task_assigned',
      title: 'New task assigned',
      message: 'A task was assigned to you.',
      taskId: IDS.task,
      readAt: new Date('2026-12-02T00:00:00.000Z'),
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    }))

    const response = await request(app)
      .patch(`/api/notifications/${IDS.notification}/read`)
      .set(authorization())

    expect(response.status).toBe(200)
    expect(response.body.notification.id).toBe(IDS.notification)
    expect(response.body.notification.readAt).toBe('2026-12-02T00:00:00.000Z')
  })

  test('lists serialized workspace activity for authenticated users', async () => {
    TeamActivity.find.mockReturnValue(createQuery([{
      _id: IDS.notification,
      actorId: IDS.admin,
      actorName: 'Workspace Admin',
      type: 'task_assigned',
      message: 'Assigned a task.',
      taskId: IDS.task,
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    }]))

    const response = await request(app)
      .get('/api/activity')
      .set(authorization())

    expect(response.status).toBe(200)
    expect(response.body.activities[0]).toMatchObject({
      actorId: IDS.admin,
      actorName: 'Workspace Admin',
      taskId: IDS.task,
    })
  })
})
