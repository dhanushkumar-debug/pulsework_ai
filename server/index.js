import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import authRoutes from './routes/auth.js'
import taskRoutes from './routes/tasks.js'

const app = express()
const port = Number(process.env.PORT) || 5000

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`))
    },
    credentials: true,
  }),
)

app.use(express.json())

app.get('/api/health', (_req, res) => {
  const isConnected = mongoose.connection.readyState === 1
  res.status(isConnected ? 200 : 503).json({
    ok: isConnected,
    database: isConnected ? 'connected' : 'disconnected',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)

app.use((err, _req, res, _next) => {
  if (err?.message?.includes('CORS')) {
    return res.status(403).json({ error: err.message })
  }
  console.error('Unhandled server error:', err)
  return res.status(500).json({ error: 'Internal server error.' })
})

async function startServer() {
  try {
    await connectDB()
    console.log(`Connected to MongoDB (database: ${mongoose.connection.name})`)

    app.listen(port, () => {
      console.log(`API server listening on http://localhost:${port}`)
    })
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error)
    process.exit(1)
  }
}

startServer()
