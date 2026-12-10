import jwt from 'jsonwebtoken'
import { User } from '../models/User.js'

export function getConfiguredAdminEmail() {
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
  if (!adminEmail) {
    if (process.env.ADMIN_USER_ID?.trim()) {
      throw new Error('ADMIN_USER_ID is no longer supported; set ADMIN_EMAIL instead.')
    }
    return ''
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
    throw new Error('ADMIN_EMAIL must be a valid email address.')
  }
  return adminEmail
}

export function isAdminUser(user) {
  const adminEmail = getConfiguredAdminEmail()
  return Boolean(adminEmail && user?.email?.trim().toLowerCase() === adminEmail)
}

export function getUserRole(user) {
  return isAdminUser(user) ? 'admin' : 'employee'
}

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim()
  if (
    !secret ||
    secret.length < 32 ||
    secret.toLowerCase().startsWith('replace-with')
  ) {
    throw new Error('JWT_SECRET must be a random value of at least 32 characters.')
  }
  return secret
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
    },
    getJwtSecret(),
    { algorithm: 'HS256', expiresIn: '7d' },
  )
}

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' })
  }

  const token = header.slice('Bearer '.length).trim()
  let payload
  try {
    payload = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] })
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' })
  }

  if (typeof payload.sub !== 'string') {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' })
  }

  try {
    const user = await User.findById(payload.sub).select('fullName email').lean()
    if (!user) {
      return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' })
    }

    req.userId = payload.sub
    req.userRole = getUserRole(user)
    req.authenticatedUser = user
    return next()
  } catch (error) {
    console.error('Authentication lookup error:', error)
    return res.status(503).json({ error: 'Unable to verify your account right now.' })
  }
}

export function requireAdmin(req, res, next) {
  if (req.userRole !== 'admin') {
    return res.status(403).json({ error: 'Administrator access required.' })
  }
  return next()
}
