import bcrypt from 'bcryptjs'
import express from 'express'
import { requireAuth, signAuthToken } from '../middleware/auth.js'
import { User } from '../models/User.js'

const router = express.Router()

function serializeUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
  }
}

router.post('/register', async (req, res) => {
  try {
    const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : ''
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''

    if (fullName.length < 2) {
      return res.status(400).json({ error: 'Please enter your full name.' })
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' })
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' })
    }

    const existing = await User.findOne({ email }).lean()
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' })
    }

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ fullName, email, passwordHash })
    const token = signAuthToken(user)

    return res.status(201).json({
      token,
      user: serializeUser(user),
    })
  } catch (error) {
    console.error('Register error:', error)
    return res.status(500).json({ error: 'Unable to create account right now.' })
  }
})

router.post('/login', async (req, res) => {
  try {
    const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : ''
    const password = typeof req.body.password === 'string' ? req.body.password : ''

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const token = signAuthToken(user)
    return res.json({
      token,
      user: serializeUser(user),
    })
  } catch (error) {
    console.error('Login error:', error)
    return res.status(500).json({ error: 'Unable to sign in right now.' })
  }
})

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).lean()
    if (!user) {
      return res.status(404).json({ error: 'User not found.' })
    }
    return res.json({ user: serializeUser(user) })
  } catch (error) {
    console.error('Fetch current user error:', error)
    return res.status(500).json({ error: 'Unable to verify session.' })
  }
})

export default router
