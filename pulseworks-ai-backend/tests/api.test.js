import { beforeEach, describe, expect, jest, test } from '@jest/globals'
import express from 'express'
import jwt from 'jsonwebtoken'
import request from 'supertest'

process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters'
process.env.ADMIN_EMAIL = 'admin@example.com'

const bcrypt = {
  compare: jest.fn(),
  hash: jest.fn(),
}
const User = {
  create: jest.fn(),
  findById: jest.fn(),
  findOne: jest.fn(),
}
const LoginAuditLog = {
  countDocuments: jest.fn(),
  create: jest.fn(),
  find: jest.fn(),
}
const notifyWorkspaceMemberAdded = jest.fn()

jest.unstable_mockModule('bcryptjs', () => ({ default: bcrypt }))
jest.unstable_mockModule('../models/User.js', () => ({ User }))
jest.unstable_mockModule('../models/LoginAuditLog.js', () => ({ LoginAuditLog }))
jest.unstable_mockModule('../services/realtime.js', () => ({ notifyWorkspaceMemberAdded }))

const { default: authRoutes } = await import('../routes/auth.js')
const { default: adminRoutes } = await import('../routes/admin.js')

const app = express()
app.use(express.json())
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)

function createQuery(results) {
  const query = {}
  query.select = jest.fn(() => query)
  query.sort = jest.fn(() => query)
  query.skip = jest.fn(() => query)
  query.limit = jest.fn(() => query)
  query.lean = jest.fn().mockResolvedValue(results)
  return query
}

function setAuthenticatedUser(user) {
  const query = {
    lean: jest.fn().mockResolvedValue(user),
  }
  query.select = jest.fn().mockReturnValue(query)
  User.findById.mockReturnValue(query)
}

function createToken(userId) {
  return jwt.sign({ sub: userId }, process.env.JWT_SECRET, { algorithm: 'HS256' })
}

describe('authentication routes', () => {
  beforeEach(() => {
    process.env.ADMIN_EMAIL = 'admin@example.com'
    User.findOne.mockResolvedValue(null)
    User.create.mockReset()
    User.findById.mockReset()
    bcrypt.compare.mockResolvedValue(false)
    bcrypt.hash.mockResolvedValue('hashed-password')
    LoginAuditLog.create.mockResolvedValue({})
    notifyWorkspaceMemberAdded.mockResolvedValue(undefined)
  })

  test('records successful login identity without storing the password', async () => {
    const user = {
      _id: 'employee-1',
      email: 'employee@example.com',
      fullName: 'Taylor Employee',
      passwordHash: 'stored-hash',
    }
    User.findOne.mockResolvedValue(user)
    bcrypt.compare.mockResolvedValue(true)

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'correct-password' })

    expect(response.status).toBe(200)
    expect(response.body.user).toMatchObject({
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: 'employee',
    })
    expect(response.body.token).toEqual(expect.any(String))
    expect(LoginAuditLog.create).toHaveBeenCalledWith({
      outcome: 'success',
      email: user.email,
      userId: user._id,
      fullName: user.fullName,
    })
    expect(JSON.stringify(LoginAuditLog.create.mock.calls)).not.toContain('correct-password')
  })

  test('records failed attempts for unknown accounts without persisting credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'missing@example.com', password: 'guess-password' })

    expect(response.status).toBe(401)
    expect(LoginAuditLog.create).toHaveBeenCalledWith({
      outcome: 'failure',
      email: 'missing@example.com',
    })
    expect(JSON.stringify(LoginAuditLog.create.mock.calls)).not.toContain('guess-password')
  })

  test('records a failed password check against the matching employee account', async () => {
    const user = {
      _id: 'employee-2',
      email: 'employee@example.com',
      fullName: 'Taylor Employee',
      passwordHash: 'stored-hash',
    }
    User.findOne.mockResolvedValue(user)
    bcrypt.compare.mockResolvedValue(false)

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'wrong-password' })

    expect(response.status).toBe(401)
    expect(LoginAuditLog.create).toHaveBeenCalledWith({
      outcome: 'failure',
      email: user.email,
      userId: user._id,
      fullName: user.fullName,
    })
    expect(JSON.stringify(LoginAuditLog.create.mock.calls)).not.toContain('wrong-password')
  })

  test('rejects missing login fields and records a failed attempt', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'employee@example.com' })

    expect(response.status).toBe(400)
    expect(LoginAuditLog.create).toHaveBeenCalledWith({
      outcome: 'failure',
      email: 'employee@example.com',
    })
    expect(User.findOne).not.toHaveBeenCalled()
  })

  test('rejects invalid registration input before accessing the database', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ fullName: 'T', email: 'employee@example.com', password: 'short' })

    expect(response.status).toBe(400)
    expect(User.findOne).not.toHaveBeenCalled()
    expect(User.create).not.toHaveBeenCalled()
  })

  test('registers a normalized account and issues an employee token', async () => {
    const user = {
      _id: 'employee-3',
      email: 'employee@example.com',
      fullName: 'Taylor Employee',
    }
    User.findOne.mockReturnValue({
      lean: jest.fn().mockResolvedValue(null),
    })
    User.create.mockResolvedValue(user)

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: user.fullName,
        email: ' EMPLOYEE@EXAMPLE.COM ',
        password: 'correct-password',
      })

    expect(response.status).toBe(201)
    expect(User.create).toHaveBeenCalledWith({
      fullName: user.fullName,
      email: user.email,
      passwordHash: 'hashed-password',
    })
    expect(response.body.user.role).toBe('employee')
    expect(response.body.token).toEqual(expect.any(String))
  })

  test('rejects registration when the normalized email already exists', async () => {
    User.findOne.mockReturnValue({
      lean: jest.fn().mockResolvedValue({ _id: 'existing-user' }),
    })

    const response = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Taylor Employee',
        email: ' EMPLOYEE@EXAMPLE.COM ',
        password: 'correct-password',
      })

    expect(response.status).toBe(409)
    expect(User.create).not.toHaveBeenCalled()
  })

  test('returns the authenticated user from the current-session endpoint', async () => {
    const user = {
      _id: 'employee-5',
      email: 'employee@example.com',
      fullName: 'Taylor Employee',
    }
    setAuthenticatedUser(user)

    const response = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${createToken(user._id)}`)

    expect(response.status).toBe(200)
    expect(response.body.user).toEqual({
      id: user._id,
      email: user.email,
      fullName: user.fullName,
      role: 'employee',
    })
  })

  test('records attempts rejected by the login rate limiter without storing passwords', async () => {
    let response
    for (let attempt = 0; attempt < 11; attempt += 1) {
      response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'limited@example.com', password: 'never-store-this' })
    }

    expect(response.status).toBe(429)
    expect(LoginAuditLog.create).toHaveBeenLastCalledWith({
      outcome: 'failure',
      email: 'limited@example.com',
    })
    expect(JSON.stringify(LoginAuditLog.create.mock.calls)).not.toContain('never-store-this')
  })
})

describe('admin login-history route', () => {
  beforeEach(() => {
    process.env.ADMIN_EMAIL = 'admin@example.com'
    LoginAuditLog.countDocuments.mockResolvedValue(101)
    LoginAuditLog.find.mockReturnValue(createQuery([
      {
        _id: { toString: () => 'audit-1' },
        email: 'employee@example.com',
        fullName: 'Taylor Employee',
        outcome: 'failure',
        createdAt: new Date('2026-01-02T03:04:00.000Z'),
      },
    ]))
  })

  test('requires authentication and denies employee accounts', async () => {
    const unauthenticated = await request(app).get('/api/admin/login-audit')
    expect(unauthenticated.status).toBe(401)

    setAuthenticatedUser({
      _id: 'employee-4',
      email: 'employee@example.com',
      fullName: 'Taylor Employee',
    })
    const token = createToken('employee-4')
    const employeeResponse = await request(app)
      .get('/api/admin/login-audit')
      .set('Authorization', `Bearer ${token}`)

    expect(employeeResponse.status).toBe(403)
    expect(LoginAuditLog.find).not.toHaveBeenCalled()
  })

  test('returns paginated login records only to the configured admin', async () => {
    setAuthenticatedUser({
      _id: 'admin-1',
      email: 'admin@example.com',
      fullName: 'Workspace Admin',
    })
    const token = createToken('admin-1')

    const response = await request(app)
      .get('/api/admin/login-audit?page=2')
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      page: 2,
      pageSize: 100,
      total: 101,
      logs: [{
        id: 'audit-1',
        email: 'employee@example.com',
        fullName: 'Taylor Employee',
        outcome: 'failure',
        createdAt: '2026-01-02T03:04:00.000Z',
      }],
    })
    const filter = LoginAuditLog.find.mock.calls[0][0]
    expect(filter.createdAt.$gte).toBeInstanceOf(Date)
    const filterAge = Date.now() - filter.createdAt.$gte.getTime()
    expect(filterAge).toBeGreaterThanOrEqual(30 * 24 * 60 * 60 * 1000 - 1000)
    expect(filterAge).toBeLessThanOrEqual(30 * 24 * 60 * 60 * 1000 + 1000)
    expect(LoginAuditLog.find.mock.results[0].value.skip).toHaveBeenCalledWith(100)
  })

  test('rejects invalid pagination input', async () => {
    setAuthenticatedUser({
      _id: 'admin-1',
      email: 'admin@example.com',
      fullName: 'Workspace Admin',
    })
    const token = createToken('admin-1')

    const response = await request(app)
      .get('/api/admin/login-audit?page=0')
      .set('Authorization', `Bearer ${token}`)

    expect(response.status).toBe(400)
    expect(LoginAuditLog.find).not.toHaveBeenCalled()
  })
})
