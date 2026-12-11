import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import express from 'express'
import request from 'supertest'
import {
  authorization,
  configureAuthenticatedUsers,
  createQuery,
  IDS,
  USERS,
} from './test-helpers.js'

const Task = {
  create: jest.fn(),
  exists: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndDelete: jest.fn(),
  findOneAndUpdate: jest.fn(),
}
const TaskComment = {
  deleteMany: jest.fn(),
  find: jest.fn(),
}
const User = {
  find: jest.fn(),
  findById: jest.fn(),
}
const createActivity = jest.fn()
const createNotification = jest.fn()
const emitWorkspace = jest.fn()
const notifyWorkspace = jest.fn()
const saveTaskComment = jest.fn()

jest.unstable_mockModule('../models/Task.js', () => ({
  TASK_PRIORITIES: ['Low', 'Medium', 'High'],
  TASK_STATUSES: ['Pending', 'In Progress', 'Completed'],
  Task,
}))
jest.unstable_mockModule('../models/TaskComment.js', () => ({ TaskComment }))
jest.unstable_mockModule('../models/User.js', () => ({ User }))
jest.unstable_mockModule('../services/realtime.js', () => ({
  createActivity,
  createNotification,
  emitWorkspace,
  notifyWorkspace,
  saveTaskComment,
  serializeComment: (comment) => comment,
}))

const { default: taskRoutes } = await import('../routes/tasks.js')
const app = express()
app.use(express.json())
app.use('/api/tasks', taskRoutes)

function makeTask(overrides = {}) {
  const task = {
    _id: IDS.task,
    title: 'Prepare release',
    description: 'Complete release checklist',
    assignedEmployee: USERS[IDS.employee].fullName,
    assignedTo: IDS.employee,
    priority: 'High',
    dueDate: '2026-12-20',
    status: 'Pending',
    createdAt: new Date('2026-12-01T00:00:00.000Z'),
    updatedAt: new Date('2026-12-01T00:00:00.000Z'),
    ...overrides,
  }
  return { ...task, toObject: () => task }
}

describe('task routes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    configureAuthenticatedUsers(User)
    Task.find.mockReturnValue(createQuery([]))
    Task.exists.mockResolvedValue(true)
    Task.findById.mockReturnValue(createQuery(null))
    Task.findByIdAndDelete.mockReturnValue(createQuery(null))
    Task.findOneAndUpdate.mockReturnValue(createQuery(null))
    TaskComment.find.mockReturnValue(createQuery([]))
    TaskComment.deleteMany.mockResolvedValue({})
    createActivity.mockResolvedValue({})
    createNotification.mockResolvedValue({})
    notifyWorkspace.mockResolvedValue([])
    saveTaskComment.mockResolvedValue({
      id: 'comment-1',
      taskId: IDS.task,
      content: 'Looks good.',
    })
  })

  test('requires authentication to list tasks', async () => {
    const response = await request(app).get('/api/tasks')

    expect(response.status).toBe(401)
    expect(Task.find).not.toHaveBeenCalled()
  })

  test('lists and serializes tasks for an authenticated employee', async () => {
    Task.find.mockReturnValue(createQuery([makeTask()]))

    const response = await request(app)
      .get('/api/tasks')
      .set(authorization())

    expect(response.status).toBe(200)
    expect(response.body.tasks).toHaveLength(1)
    expect(response.body.tasks[0]).toMatchObject({
      id: IDS.task,
      title: 'Prepare release',
      assignedTo: IDS.employee,
      assignedEmail: '',
    })
  })

  test('restricts the assignee directory to admins', async () => {
    const response = await request(app)
      .get('/api/tasks/assignees')
      .set(authorization())

    expect(response.status).toBe(403)
    expect(User.find).not.toHaveBeenCalled()
  })

  test('lists employees for an admin', async () => {
    User.find.mockReturnValue(createQuery([USERS[IDS.employee], USERS[IDS.assignee]]))

    const response = await request(app)
      .get('/api/tasks/assignees')
      .set(authorization(IDS.admin))

    expect(response.status).toBe(200)
    expect(response.body.employees).toEqual([
      { id: IDS.employee, fullName: 'Taylor Employee', email: 'employee@example.com' },
      { id: IDS.assignee, fullName: 'Jamie Assignee', email: 'jamie@example.com' },
    ])
    expect(User.find).toHaveBeenCalledWith({ email: { $ne: 'admin@example.com' } })
  })

  test('rejects invalid task ids when listing comments', async () => {
    const response = await request(app)
      .get('/api/tasks/not-an-id/comments')
      .set(authorization())

    expect(response.status).toBe(400)
    expect(Task.exists).not.toHaveBeenCalled()
  })

  test('returns not found when listing comments for a missing task', async () => {
    Task.exists.mockResolvedValue(false)

    const response = await request(app)
      .get(`/api/tasks/${IDS.task}/comments`)
      .set(authorization())

    expect(response.status).toBe(404)
    expect(TaskComment.find).not.toHaveBeenCalled()
  })

  test('lists comments for an existing task', async () => {
    const comment = { id: 'comment-1', content: 'Looks good.' }
    TaskComment.find.mockReturnValue(createQuery([comment]))

    const response = await request(app)
      .get(`/api/tasks/${IDS.task}/comments`)
      .set(authorization())

    expect(response.status).toBe(200)
    expect(response.body.comments).toEqual([comment])
  })

  test('validates comment content before saving', async () => {
    const response = await request(app)
      .post(`/api/tasks/${IDS.task}/comments`)
      .set(authorization())
      .send({ content: '   ' })

    expect(response.status).toBe(400)
    expect(saveTaskComment).not.toHaveBeenCalled()
  })

  test('creates a comment for an authenticated user', async () => {
    const response = await request(app)
      .post(`/api/tasks/${IDS.task}/comments`)
      .set(authorization())
      .send({ content: '  Looks good.  ' })

    expect(response.status).toBe(201)
    expect(response.body.comment.content).toBe('Looks good.')
    expect(saveTaskComment).toHaveBeenCalledWith({
      taskId: IDS.task,
      author: USERS[IDS.employee],
      content: 'Looks good.',
    })
  })

  test('rejects task creation with invalid fields', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .set(authorization())
      .send({ title: 'Task', description: 'Details', priority: 'Urgent', dueDate: '2026-12-20' })

    expect(response.status).toBe(400)
    expect(Task.create).not.toHaveBeenCalled()
  })

  test('allows employees to create tasks for themselves', async () => {
    Task.create.mockResolvedValue(makeTask())

    const response = await request(app)
      .post('/api/tasks')
      .set(authorization())
      .send({
        title: 'Prepare release',
        description: 'Complete release checklist',
        priority: 'High',
        dueDate: '2026-12-20',
      })

    expect(response.status).toBe(201)
    expect(Task.create).toHaveBeenCalledWith(expect.objectContaining({
      assignedEmployee: USERS[IDS.employee].fullName,
      assignedTo: IDS.employee,
      createdBy: IDS.employee,
    }))
    expect(createActivity).toHaveBeenCalled()
  })

  test('rejects invalid employee task assignees for admins', async () => {
    const response = await request(app)
      .post('/api/tasks')
      .set(authorization(IDS.admin))
      .send({
        title: 'Prepare release',
        description: 'Complete release checklist',
        assignedTo: 'not-an-id',
        priority: 'High',
        dueDate: '2026-12-20',
      })

    expect(response.status).toBe(400)
    expect(Task.create).not.toHaveBeenCalled()
  })

  test('prevents employees from changing fields other than status', async () => {
    const response = await request(app)
      .patch(`/api/tasks/${IDS.task}`)
      .set(authorization())
      .send({ title: 'New title' })

    expect(response.status).toBe(403)
    expect(Task.findById).not.toHaveBeenCalled()
  })

  test('limits employee status updates to tasks assigned to that employee', async () => {
    Task.findById.mockReturnValue(createQuery(makeTask()))
    Task.findOneAndUpdate.mockReturnValue(createQuery({
      ...makeTask({ status: 'Completed' }),
      assignedTo: USERS[IDS.employee],
    }))

    const response = await request(app)
      .patch(`/api/tasks/${IDS.task}`)
      .set(authorization())
      .send({ status: 'Completed' })

    expect(response.status).toBe(200)
    expect(Task.findOneAndUpdate).toHaveBeenCalledWith(
      { _id: IDS.task, assignedTo: IDS.employee },
      { $set: { status: 'Completed' } },
      { returnDocument: 'after', runValidators: true },
    )
    expect(response.body.task.status).toBe('Completed')
  })

  test('rejects invalid status values', async () => {
    const response = await request(app)
      .patch(`/api/tasks/${IDS.task}`)
      .set(authorization())
      .send({ status: 'Blocked' })

    expect(response.status).toBe(400)
    expect(Task.findById).not.toHaveBeenCalled()
  })

  test('requires admin access to delete tasks', async () => {
    const response = await request(app)
      .delete(`/api/tasks/${IDS.task}`)
      .set(authorization())

    expect(response.status).toBe(403)
    expect(Task.findByIdAndDelete).not.toHaveBeenCalled()
  })

  test('deletes an existing task for an admin', async () => {
    Task.findByIdAndDelete.mockReturnValue(createQuery({
      _id: IDS.task,
      title: 'Prepare release',
    }))

    const response = await request(app)
      .delete(`/api/tasks/${IDS.task}`)
      .set(authorization(IDS.admin))

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ ok: true })
    expect(TaskComment.deleteMany).toHaveBeenCalledWith({ taskId: IDS.task })
    expect(emitWorkspace).toHaveBeenCalledWith('task_deleted', { taskId: IDS.task })
  })
})
