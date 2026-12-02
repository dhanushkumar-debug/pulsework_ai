import jwt from 'jsonwebtoken'

export function getJwtSecret() {
  return process.env.JWT_SECRET || 'pulseworks-local-dev-secret'
}

export function signAuthToken(user) {
  return jwt.sign(
    {
      sub: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
    },
    getJwtSecret(),
    { expiresIn: '7d' },
  )
}

export function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required.' })
  }

  const token = header.slice('Bearer '.length).trim()
  try {
    const payload = jwt.verify(token, getJwtSecret())
    req.userId = payload.sub
    return next()
  } catch {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' })
  }
}
