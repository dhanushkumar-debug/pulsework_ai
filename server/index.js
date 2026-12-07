import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import aiRoutes from './routes/ai.js'
import authRoutes from './routes/auth.js'
import { getConfiguredAdminEmail, getJwtSecret } from './middleware/auth.js'
import { User } from './models/User.js'
import photoRoutes from './routes/photos.js'
import taskRoutes from './routes/tasks.js'

const app = express()
const port = Number(process.env.PORT) || 5000

const configuredOrigins = process.env.CORS_ORIGINS?.trim()
const allowedOrigins = (
  configuredOrigins || 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(
  helmet({
    hsts: process.env.NODE_ENV === 'production' ? undefined : false,
  }),
)
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error('Origin not allowed by CORS'))
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
)

app.use(express.json({ limit: '10kb' }))

app.get('/api/health', (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1
  res.status(isConnected ? 200 : 503).json({
    ok: isConnected,
    database: isConnected ? 'connected' : 'disconnected',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/ai', aiRoutes)
app.use('/api/photos', photoRoutes)
app.use('/api/tasks', taskRoutes)

app.use((err, _req, res, _next) => {
  if (err?.message?.includes('CORS')) {
    return res.status(403).json({ error: 'Origin not allowed.' })
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body must be 10 KB or smaller.' })
  }
  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body.' })
  }
  console.error('Unhandled server error:', err)
  return res.status(500).json({ error: 'Internal server error.' })
})

async function startServer() {
  try {
    getJwtSecret()
    const adminEmail = getConfiguredAdminEmail()
    await connectDB()
    if (adminEmail && !(await User.exists({ email: adminEmail }))) {
      throw new Error('ADMIN_EMAIL does not match an existing user account.')
    }
    console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`)

    app.listen(port, () => {
      console.log(`API server listening on http://localhost:${port}`)
    })
  } catch (error) {
    console.error('Failed to start API server:', error)
    process.exit(1)
  }
}

startServer()
