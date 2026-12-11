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

const generateContent = jest.fn()
const GoogleGenAI = jest.fn(function () {
  this.models = { generateContent }
})
const Task = {
  create: jest.fn(),
  find: jest.fn(),
}
const User = {
  find: jest.fn(),
  findById: jest.fn(),
}

jest.unstable_mockModule('@google/genai', () => ({ GoogleGenAI }))
jest.unstable_mockModule('../models/Task.js', () => ({
  TASK_PRIORITIES: ['Low', 'Medium', 'High'],
  TASK_STATUSES: ['Pending', 'In Progress', 'Completed'],
  Task,
}))
jest.unstable_mockModule('../models/User.js', () => ({ User }))

const { default: aiRoutes } = await import('../routes/ai.js')
const app = express()
app.use(express.json())
app.use('/api/ai', aiRoutes)

describe('AI assistant routes', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.GEMINI_API_KEY = 'test-gemini-key'
    configureAuthenticatedUsers(User)
    Task.find.mockReturnValue(createQuery([]))
  })

  test('requires authentication', async () => {
    const response = await request(app)
      .post('/api/ai/assistant')
      .send({ prompt: 'List my tasks' })

    expect(response.status).toBe(401)
    expect(generateContent).not.toHaveBeenCalled()
  })

  test('rejects empty or oversized prompts before calling Gemini', async () => {
    const empty = await request(app)
      .post('/api/ai/assistant')
      .set(authorization())
      .send({ prompt: '  ' })
    const oversized = await request(app)
      .post('/api/ai/assistant')
      .set(authorization())
      .send({ prompt: 'x'.repeat(2001) })

    expect(empty.status).toBe(400)
    expect(oversized.status).toBe(400)
    expect(generateContent).not.toHaveBeenCalled()
  })

  test('reports when Gemini is not configured', async () => {
    delete process.env.GEMINI_API_KEY

    const response = await request(app)
      .post('/api/ai/assistant')
      .set(authorization())
      .send({ prompt: 'List my tasks' })

    expect(response.status).toBe(503)
    expect(generateContent).not.toHaveBeenCalled()
  })

  test('returns a valid assistant response without an action', async () => {
    generateContent.mockResolvedValue({
      text: JSON.stringify({ message: 'No matching tasks were found.', action: null }),
    })

    const response = await request(app)
      .post('/api/ai/assistant')
      .set(authorization())
      .send({ prompt: 'Find my open tasks' })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      message: 'No matching tasks were found.',
      action: null,
    })
    expect(generateContent).toHaveBeenCalledWith(expect.objectContaining({
      config: { responseMimeType: 'application/json' },
    }))
  })

  test('rejects malformed Gemini output', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    generateContent.mockResolvedValue({ text: 'not JSON' })

    const response = await request(app)
      .post('/api/ai/assistant')
      .set(authorization())
      .send({ prompt: 'Find my open tasks' })

    expect(response.status).toBe(502)
    expect(response.body.error).toBe('Unable to process that instruction right now.')
    errorSpy.mockRestore()
  })

  test('rejects invalid proposed actions from Gemini', async () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
    generateContent.mockResolvedValue({
      text: JSON.stringify({ message: 'I will update it.', action: { type: 'unknown' } }),
    })

    const response = await request(app)
      .post('/api/ai/assistant')
      .set(authorization())
      .send({ prompt: 'Update a task' })

    expect(response.status).toBe(502)
    expect(response.body.error).toBe('The task assistant proposed an invalid task change.')
    errorSpy.mockRestore()
  })

  test('rejects invalid proposed actions when confirming', async () => {
    const response = await request(app)
      .post('/api/ai/assistant/confirm')
      .set(authorization())
      .send({ action: { type: 'update', taskId: 'not-an-id', updates: { status: 'Completed' } } })

    expect(response.status).toBe(400)
    expect(Task.create).not.toHaveBeenCalled()
  })

  test('prevents employees from confirming task deletions', async () => {
    const response = await request(app)
      .post('/api/ai/assistant/confirm')
      .set(authorization())
      .send({ action: { type: 'delete', taskId: IDS.task } })

    expect(response.status).toBe(403)
    expect(Task.create).not.toHaveBeenCalled()
  })

  test('allows an employee to confirm creation of their own task', async () => {
    Task.create.mockResolvedValue({
      toObject: () => ({
        _id: IDS.task,
        title: 'Prepare release',
        description: 'Complete release checklist',
        priority: 'High',
        dueDate: '2026-12-20',
        status: 'Pending',
        assignedEmployee: USERS[IDS.employee].fullName,
      }),
    })

    const response = await request(app)
      .post('/api/ai/assistant/confirm')
      .set(authorization())
      .send({
        action: {
          type: 'create',
          task: {
            title: 'Prepare release',
            description: 'Complete release checklist',
            assignedEmployee: 'Suggested assignee',
            priority: 'High',
            dueDate: '2026-12-20',
          },
        },
      })

    expect(response.status).toBe(200)
    expect(response.body).toMatchObject({ ok: true, action: 'create', task: { id: IDS.task } })
    expect(Task.create).toHaveBeenCalledWith(expect.objectContaining({
      assignedTo: IDS.employee,
      createdBy: IDS.employee,
    }))
  })
})
