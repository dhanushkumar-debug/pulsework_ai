import { jest } from '@jest/globals'
import jwt from 'jsonwebtoken'

export const TEST_SECRET = 'test-secret-with-more-than-thirty-two-characters'
process.env.JWT_SECRET = TEST_SECRET
process.env.ADMIN_EMAIL = 'admin@example.com'

export const IDS = {
  employee: '64b000000000000000000001',
  admin: '64b000000000000000000002',
  assignee: '64b000000000000000000003',
  task: '64b000000000000000000004',
  notification: '64b000000000000000000005',
}

export const USERS = {
  [IDS.employee]: {
    _id: IDS.employee,
    fullName: 'Taylor Employee',
    email: 'employee@example.com',
  },
  [IDS.admin]: {
    _id: IDS.admin,
    fullName: 'Workspace Admin',
    email: 'admin@example.com',
  },
  [IDS.assignee]: {
    _id: IDS.assignee,
    fullName: 'Jamie Assignee',
    email: 'jamie@example.com',
  },
}

export function authorization(userId = IDS.employee) {
  const token = jwt.sign({ sub: userId }, TEST_SECRET, { algorithm: 'HS256' })
  return { Authorization: `Bearer ${token}` }
}

export function configureAuthenticatedUsers(User) {
  User.findById.mockImplementation((id) => {
    const user = USERS[id]
    return {
      select: jest.fn().mockReturnValue({
        lean: jest.fn().mockResolvedValue(user || null),
      }),
    }
  })
}

export function createQuery(results) {
  const query = {}
  query.populate = jest.fn(() => query)
  query.select = jest.fn(() => query)
  query.sort = jest.fn(() => query)
  query.skip = jest.fn(() => query)
  query.limit = jest.fn(() => query)
  query.lean = jest.fn().mockResolvedValue(results)
  return query
}
